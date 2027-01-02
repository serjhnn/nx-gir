# Girk harcmanc: notes on the parts

Grigor Tatevatsi's Book of Questions (Գիրք հարցմանց),
12 parts. Files: `books/grabar/grigor-tatevatsi/
1-girk-harcmanc/` and the same path under
`books/ashkharhabar/`, aligned line for line. The
method is in `TRANSLATION_GUIDE.md`.

## How to do the next part

All 12 parts are done: the whole book, as far as the
Digilib text goes (it ends in part 12, after Պրակ
ԼԸ). The steps below are kept for a part done again:

1. If the Grabar of a part is in Digilib paragraphs,
   cut it into sentences with the script in step 1
   of `notes/3-amaran-hator.md`, commit the split on
   its own, and count the `։` without a space after
   it. Then look for lines that begin with `՝`, `՞`,
   `.` or are only `։`: the script cuts after a `։`
   that another mark follows (`։՝`, `։.`), and splits
   a run `։։` at the end of a paragraph. In part 4
   such bits were joined back to the line before (see
   `books/SOURCES.md`). In parts 10 and 11 the lines
   that are only `Հարց` were kept: they are question
   markers.
2. Translate in chunks of about 150 lines into
   `books/ashkharhabar/.../NN.txt`; the title line is
   `Հարցումների գիրք · N/12`. Check each chunk with
   the check of `TRANSLATION_GUIDE.md`.
3. Keep every `(Պրակ X)` line as it is (the letter in
   a capital) and translate its topic: the Contents
   lists these headings with their topics, and the
   check of the guide compares the two lists. A
   `Գլուխ X` line is copied as it is (`Գլուխ ԺԴ ի
   մեծ ցանկէն` too).
4. Doubtful lines get a trailing ` *`, as in parts 1
   to 5; every other line of a sentence ends with
   `։`.
5. Add « » only where the Grabar line has them; the
   check counts the added marks (`extra_marks`).
   A quoted word in the notes of a line (`Որ է`)
   keeps no marks if the Grabar has none.
6. Records: this file, `books/SOURCES.md`,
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


## English, part 1

Translated 2026-12-31 by Claude from the Grabar, with
the modern version as a help (`TRANSLATION_GUIDE.md`,
section 10), status `machine`:
`books/english/grigor-tatevatsi/1-girk-harcmanc/01.txt`,
2,863 lines, the check passes, the Contents the same.
Names: `notes/english-names.tsv`.

- The chapter lines in English: `Chapter 1 from
  the great index`, `(Section 1) Against ...`; the
  Contents read the English pointer and labels
  (`POINTER_RE`, `LABEL_*` in `nxgir_reader.py`).
  The labels are in words, the numbers in digits:
  `Section and Question 1.`
- The lines `Ա`, `Բ` ... alone (the chapters on the
  Spirit) become `1`, `2` ...; numbered lists `Ա )`
  become `1)`.
- « » kept where the Grabar has them (it quotes so
  in this part), unbalanced ones too; a sentence may
  end before a `»` (`EN_END_RE`).
- Slips kept: line 9 the list goes 1, 2, 4 (`Գ`
  missing); 225 «մտադիւր» twice; 958-959 a line
  twice; 464 "which is fitting" (the sense wants
  unfitting); 1106 9 months (the modern version
  says 10); 2263 "we call the sun one" twice; 2735
  «թէ» twice; 2727-2729 a line broken by a blank.
- Read as meant: 1607 «Քրիստոս» for «քան», greater
  than I; 2628 «բռնութիւն» as nature; 1093 the book
  «հետրին» transliterated, Hetrin.

## English, part 2

Translated 2026-12-31 by Claude from the Grabar, with
the modern version as a help, status `machine`:
`books/english/grigor-tatevatsi/1-girk-harcmanc/02.txt`,
3,439 lines, the check passes, the Contents the same.
Names: `notes/english-names.tsv` (the Latin vardapets
Albert, Isidore, Augustine, Thomas; Hierotheus,
Succensus, Cledonius, Gevorg and others).

- The chapter lines: `Chapter 8 from the great
  index.` and `Chapter 9. On the Angels.` (the
  reader now reads a period after the number, as
  `Գլուխ Թ.`); `(Պրակ բ)` in small letters is
  `(Section 2)`. The table of the third volume
  (1552-1675) keeps its `1)` lists.
- Terms: `յարացոյց` the exemplar, `նախագաղափար`
  the archetype; the four ways of theology
  (Section 18) impressive, causal, symbolic,
  mystical; `բացբարձական` abstract (by taking
  away), `ուրացական` negating; the ranks of the
  angels as in `english-names.tsv`.
- Letters: `այբ`, `քէ` transliterated, ayb and ke
  (3232-3235, beside alpha and o); `գիծն կոչեցեալ
  այբ` (1884), the stroke called ayb.
- Slips kept: 3393-3397 three lines twice
  (3399-3403); 3030 and 3033 "Second" twice (no
  "Third"); 3374 Section 6 after Section 3 (4 and 5
  missing); 2198 «Եմ եմ», "I am, I am He who is";
  3280-3281 intelligible and intellectual the other
  way round from what follows; 1475 "it does not
  know him" twice; « » unbalanced as the Grabar has
  them (338, 746, 1264).
- Read as meant: 3113 `ի ի գլուխն ԼԵ համարն`,
  "chapter 20, number 35" (the second `ի` the
  numeral Ի); 1009 `ազդումն`, an influence; the OCR
  spaces inside words read as one word.

## English, part 3

Translated 2026-12-31 by Claude from the Grabar, with
the modern version as a help, status `machine`:
`books/english/grigor-tatevatsi/1-girk-harcmanc/03.txt`,
3,513 lines, the check passes, the Contents the same.
Names: `notes/english-names.tsv` (the nine archangels,
the planets and their Persian names, the zodiac, the
planet-gods of the week, the Armenian, Hebrew,
Albanian, Georgian and Greek months).

- The puns on names are kept, the Armenian word
  transliterated in parentheses: night (gisher) and
  garsh- (2855, 3258); the year (tari) carries
  (tani), 2866-2873 in English words; garun, amarn,
  ashun, dzmern (3297-3344); the months (3460-3489:
  nor, navel, horen, sahmanen, krelov, kaghi, arants,
  ari, ah, mayr, marg, hur otits).
- The days of the week by their meaning: kiraki the
  Lord's day, the second ... fifth day of the week,
  Friday, the Sabbath (2888-2898).
- Numbers in letters as digits: ՅԽԸ 348, յլը 338,
  իթ 29, յկե 365, յծդ 354, ռպ 1,800, ժըռ 18,000,
  շլբ 532; ցպխ (2967) 6,840 (19 times 360, as the
  sum wants); սբճ (2956) read as 3,200 (24 hours of
  1,800 minutes are 43,200; the letters as they
  stand do not make it); ԺՃՌ (359) "ten hundred
  thousand", as the letters read.
- Slips kept: 2430 the seven planets are Zohal,
  Saturn, Mars, the Sun, Jupiter, Mercury and the
  Moon (Saturn twice, by its Persian and Armenian
  names, Venus missing); 338-340 "Second" then
  "Fourth", no Third; 3018 a second Section 25 after
  Section 26; 3130-3189 the list names the tenth
  "of time" and its explanation "without end";
  1037 «ի չարութեան» twice; 2449-2450 "First"
  twice; 2002 `Հարց (Պրակ ԺԲ)`, "A question (Section
  12)", the mark twice.
- Read as meant (the modern version reads them so
  too): 2545 «լուսնի» as light; 2794 on «բաժան» as
  twelve; 3253 «զինուայ» as «զի նուազ», the dim
  lights; 2753 «այք» the eye; 2755 «քձ» Christ;
  2862 «թէպէտ ժամ» as 9 hours; 3013 «է երրորդն» the
  seventh; 3235 «մերժ» near; 3487 «զմարդ» the meadow
  (marg).
- 691 «Մեդոթ» as Methodius, the name of 989.
- 1963 the line breaks off: "but nature."

## English, part 4

Translated 2026-12-31 by Claude from the Grabar, with
the modern version as a help, status `machine`:
`books/english/grigor-tatevatsi/1-girk-harcmanc/04.txt`,
3,962 lines, the check passes, the Contents the same.
Names: `notes/english-names.tsv` (the twelve winds,
Etna and Baku, Semiramis and Ara, the planets of the
seven chief members, Pluz Erznkatsi).

- Puns transliterated in parentheses: earth (erkir),
  two things (erku ir), fear (erkir), world
  (ashkharh), lament (ashkhar) (583-596, 1837); tree
  (tsar), servant (tsaray), crooked (tsur), old
  (tser), wood (payt), rotting (ptel) (935-945);
  soghun, anasun, gazan (1046-1050); the names
  Adam gave (1330-1333); genius (hanchar) (3793-3796).
- The two `(Section 51)` heads kept as the Grabar
  has them (1168 and 1182-1183); 1166 an answer with
  nothing after it; 950-952 a question and answer
  with no text.
- Numbers in letters as digits: յկե 365, ԲՃԽԸ and
  մխը 248, յկզ 366, ճիը 128 (4 times 32), մլը 238;
  գճխը (2577) read as 348 (366 less the 18 chief
  sinews; the modern keeps the letters).
- `թէպէտ` for the numeral Թ, as in part 3: the right
  side "nine bones" (2505), "9 months" (3540), the
  "9th hour" (3641), "9" in 3550-3557.
- Read as meant (the modern version reads them so
  too): 3544 «ի գ տարերց» as the 4 elements; 3913
  «ա անձինք» as 3 persons; 1057 «ռ ազգ» a thousand
  kinds, 600 on land.
- Slips kept: 1757 and 1783 the Twentieth of the
  index twice; 819 "the qualities of colors are 3", four named;
  3676 a "Fifth" with no second to fourth before it;
  1514-1515 and 3237-3238 a word cut across two lines
  ("Now, what." / "do you say ...", "why." / "does
  it die ..."); 3042 a stray `(`; 3661 a `«` with no
  close; 171 a sentence with no end, as in the
  Grabar.
- 2135 `բացթողում՝ էջ 236 (աջ սիւնեակ)`, the
  editor's note of a gap, translated: "omitted: page
  236 (right column)"; the next line begins
  mid-sentence.
- Unclear, best reading: 1129 «ապաւառ ... եփենոսին»
  "armor, like the ephenos"; 3550 «իմ արդն» "the
  balanced"; 2893 «Փառքն՝ պատրանոց» "glory, the
  veil".

## English, part 5

Translated 2026-12-31 by Claude from the Grabar, with
the modern version as a help, status `machine`:
`books/english/grigor-tatevatsi/1-girk-harcmanc/05.txt`,
3,825 lines, the check passes, the Contents the same.
Names: `notes/english-names.tsv` (the patriarchs and
their wives, the 72 tongues, Melchizedek's parents,
Job's kin, Keturah's sons, Jannes and Jambres).

- Puns transliterated in parentheses: woman (kin),
  half (kes), rib (kogh) ... life (kyank) (211-235);
  Eber, brought (eber) (1516-1518); Nakhchivan, the
  first landing (nakh ijevan) (1287); lion (ariuts),
  I shall take (arits) (2468); gavazan, avazan,
  sapon (1424). The name He Who Is: Is, Was, Will
  Be (2268-2282, 3341-3359).
- `բաժան` as twelve (ԲԺ, as in part 3): 363, 672,
  716, 718, 740, 1818 (the modern: apart).
- `է երրորդ` as the seventh (851, 867, 1244 Tishri),
  `Ե երրորդ` the fifth (3271), `թէպէտ` nine (1072,
  1075), as in parts 3 and 4.
- Numbers in letters as digits: բճ 200, ԹՃ 900, դճ
  400, ճի 120, եճ եւ իե 525, իեռ 25,000, ԶՃՌՔ
  600,000, ե բիւր 50,000, էռ 7,000, ԲՃԽԸ and մխը
  248, բիւր մի եւ դռ 14,000; 954 «զշ ամն» 500 years
  (the modern: a hundred); 1065 «է ժամ» 7 hours (the
  modern: one); 997 five reasons (the modern: seven);
  1820 «հօրէ» read as հ, the seventy disciples.
- The years from Adam (3644-3660) as the letters
  read: 430 = 205 + 225, 144 in servitude, ծթ 59
  (the modern: 9); 2,242 + 942 + 505 = 3,689 by the
  Seventy; գռպթ and վպթ 3,809 with Cainan's 120
  years, by Eusebius (`ըստ եւ Սեբեայ`). The modern
  version has other sums.
- `սիրեցէքն` (1803, 3435, 3753), the first word of
  Wisdom (Love), as the book of Wisdom (the modern:
  Sirach).
- Read as meant (the modern too, mostly): 1679
  «Ա՛րդ՝ արութիւն» righteousness (Ps. 85:11); 1903
  the eighth day; 2738 raiders; 2921 «Ափիբերան»
  speechless; 3156 slaughtered; 3162 bitter; 3169
  the cloud; 3193 springs; 3225 Dathan's band; 3413
  «որոտն» the frogs (3469 has գորտն; the modern:
  thunder); 3664 «Ովսիա» Josiah, who kept the
  Passover (the modern: Uzziah); 3721 «գնծի»
  coriander; 954 «Նոյն» Noah; 1123 Josiah.
- Unclear, best reading: 1186 «սագաշէն» sagashen;
  1201 «պապ լինի երեսնամենի» a grandfather at thirty
  (the modern: mature); 2716 «հէճուպն» chamberlain
  (hejup); 725 nashih, dorak; 1455 «արապն» the Arab,
  as it stands.
- Slips kept: 655-656 a word cut across two lines
  ("And Moses, what." / "was he carrying"); 1162 and
  3001 a sentence with no end; 2541 four kinds of
  bonds, three named; 3039 a line that seems to
  belong elsewhere (the ram, the quail, the stater);
  3063-3113 the years of Job and Job as a figure of
  Adam a second time (3003-3040), both translated.
- Left out: a stray `լ` (836, 2227) and a stray `»`
  (1825, 2661); 1982 begins with `&` (եւ), "And".
- Lists with letters as numbers in `1)`, `2)` (2785,
  2827, 2829, 2896, 3145-3146), as in part 1. The 72
  tongues (1477): the names known in English so, the
  others transliterated without the plural -k.

## English, part 6

Translated 2026-12-31 by Claude from the Grabar, with
the modern version as a help, status `machine`:
`books/english/grigor-tatevatsi/1-girk-harcmanc/06.txt`,
3,761 lines, the check passes, the Contents the same.
Names and terms: `notes/english-names.tsv` (the twelve
stones, the vestments, the breads of the offerings,
Gershon, Kohath, Merari, Sihon and Og, Nehushtan,
Ebal and Gerizim, the hymns of the hours).

- What it covers: Sections 30-36, Exodus (the ten
  words, the tabernacle, the ark, the lampstand, the
  vestments and the stones, the tablets, the face of
  Moses); `Chapter 21 from the great index` (786),
  Sections 37-54, Leviticus; `Chapter 22` (2146),
  Sections 55-67, Numbers; `Chapter 23` (3064),
  Sections 68-76, Deuteronomy.
- Section 50 is missing in the Grabar (Section 49,
  then 51 at 1902): kept.
- The letters as numbers: `է` as 7 throughout
  (lampstand, lambs, ages, the seven words of Balaam),
  `թէպէտ` as 9 (182, 223), `բաժան` as 12 (496, 1044,
  1080, 1083, 2160, 2266); 1102 `բճծբ` 252 (`ԲՃ` 200,
  as in part 4); 2257 600,000, "60 myriads and 3,000
  and 650" (`ոծ`; the Bible has 550); 2266 "12
  myriads and 50,200", as the letters read; 663 `ԻՌ`
  20,000 years; 1332 `ք` read as 40 days, 1523 `թ`
  the 9th part, 2320 `իծ` 50, 2237 `Գ, Ժ` 30, 3304
  `հը` chapter 18 (the modern version reads them so
  too); 3694 `իռ ... բբռ` best reading "20,000 ...
  10,000" (Luke 14:31).
- References as the Grabar gives them: 194 Leviticus
  number 50; 1397 chapter 16 number 26; 1830 chapter
  18 number 26; 1967 chapter 35 number 38; 2250
  chapter 16 number 23; 2777, 2885 chapter 20; 2779
  chapter 13; 3427 number 20.
- Words added in parentheses: 2183 "(5) didrachms",
  2319 "(5) years".
- Puns transliterated in parentheses: 2235 youth
  (patanyak), wrapped (pateats).
- Slips kept: 546-547 "they anointed" twice; 682 3
  ages, four named; 2229 7 ages, six named and the
  infant; 1281 a "Fifth" after four "Again"; 1372 ten
  tables, nine named; 2108 a "Seventh" right after
  the "First"; 3289, 3295 "Sixth", "Seventh" after
  heads not numbered; 2997 Philip 40 days outside
  paradise; « » unbalanced as the Grabar has them
  (850, 862); 3710 a line that ends with `՝`.
- Read as meant (the modern version mostly so too):
  247 `Ժ. են` the 15th of Nisan; 1080 `զզ` the 12
  loaves; 1571 `իէ` 7 ages; 2447 `Գադան` Dathan;
  2633 `եղաց` sins; 2666 `ք` Christ; 2686 `էմն` the
  rock; 2692 `շաչն` the Cross; 2786 `Թէեսթան անուն
  դրին` they named it Nehushtan; 2885 `կաքարդաց`
  sorcerers; 3046 `բերքաթուր` purgatory; 3100
  `կանայք` the stations; 3236 `մեղաց` honey; 3387
  `Ե` and.
- Unclear, best reading: 324 `ԻԵ երրորդ` the fifth
  age, 328 the finger "the thousandth"; 401 Khodes;
  509 the river Thorkometos; 1657 `տեռատես` "it is
  seen"; 2055 "it is half a part"; 2107 `ախչիլն` the
  looking; 2745 `լարս` stings; 2993 `որմունք` "the
  other 9"; 3042 `գիթվոր` a man who has killed; 3114
  `յաթէ մարդ` the man of falsehood; 3151 `լրոյ`
  hearing; 3439 `դերաքասն` the deceiver.
- Transliterated where no English word was found:
  imkuft (227), anganak (1103), bokegh, shot, kakar,
  kaskara, murk, griv (1007-1086), apavar (2534),
  achar, bej, vhuks, hazimat (2866-2870), gojazm and
  sutak (511, 514), shtrturmugh (1418), mesedi (2053).
- Line 1144 and 2941 begin with `Գլուխն` (the head):
  not chapter marks; the Contents do not read them,
  in the Grabar or in English.

## English, part 7

Translated 2026-12-31 by Claude from the Grabar, with
the modern version as a help, status `machine`:
`books/english/grigor-tatevatsi/1-girk-harcmanc/07.txt`,
3,643 lines, the check passes, the Contents the same.
Names and terms: `notes/english-names.tsv` (the
judges, the kings of Judah and Israel, the Assyrian
kings, the genealogies of the Virgin and of Joseph).

- What it covers: Sections 77-82, the end of the
  sixth volume; the list of the seventh volume (375);
  `Chapter 24` (486) to `Chapter 29` (2056), Sections
  1-35 of the seventh: Joshua, Judges, 1-4 Kingdoms,
  the captivities, the sevens of Daniel, the canon,
  the years; the list of the eighth volume (2532);
  `Chapter 30` (2654), the Prelude, Sections 1-15:
  the Incarnation, to the ways of union.
- Numbers in letters put in digits (the sums the
  modern version keeps in letters too): 2419-2424
  5,263, 5,976, 553; 2460 4,169; 2527-2528 2,242,
  5,198; 2409-2411 the verses 19,129, 18,591, 37,720
  (`ա՞.` read as a myriad: the sum agrees); 2236 the
  sevens 483, 2240 the olympiads 65 and 186; 2945
  `ԻԴ` read `ի Դ`, "into 4".
- Slips kept: 289 `եւեւեւեւ`, "and and and and";
  1246 "Fifth third"; 1431-1446 the answer on the
  water of Bethlehem twice; 783-784 the line on Paul
  in Acts twice; 1625, 1646, 1666 "Fiftieth",
  "Sixtieth", "Seventieth" in the comparison of
  David; 3253 "not the Father or the Son" (the Spirit
  meant); 3444-3445 "the second birth" twice; 2044
  "Why did he pray (7) times" (the `է` missing; added
  in parentheses).
- Read as meant: 3074 and 3166 `ի Քրիստոսէ`, "of
  you"; 722 `Զաքար` is `զԱքար`, Achan; 2476 `Զ
  չորքս` "these four" (the `Զ` of the object).
- Unclear, best reading: 660 `սիրեցէքն` "Sirach";
  1926 `Սամեայ` Shemaiah; 1585 `յողոգոմեանն` "at the
  hosanna"; 1808 `ի սելով` "at Siloam"; 443 `ժժ`
  "10 and 10"; 1206 the fatted calf; 1703 `ի
  դաշտանւոյն գօդի` "in the courses, in the cold";
  2895 `պրոպատիկէ` the Probatic; 2326 "the Falling
  Asleep, with the brother".
- Transliterated: gaylakhagh (the flint knives of
  Joshua), sen and shan, angosneats and angushneats
  (90), kaskara (as part 6), jvari (the Georgian
  word, explained), Nesa, Mount Somoron.
- `վհուկ` is "witch" here (the witch of Endor), not
  vhuk as in the list of part 6.
- The acrostic on the name Jesus (3544-3555): the
  six lines translated; the initials do not spell it.

## English, part 8

Translated 2026-12-31 by Claude from the Grabar, with
the modern version as a help, status `machine`:
`books/english/grigor-tatevatsi/1-girk-harcmanc/08.txt`,
2,810 lines, the check passes, the Contents the same.
Names and terms: `notes/english-names.tsv` (the names
around the Cross, the fathers of the councils).

- What it covers: Sections 16-32 of the eighth
  volume (3-1983): soul and body, the Nativity on
  6 January, the circumcision, the baptism, the
  Cross, the incorrupt body, the hells, Great
  Saturday, the resurrection, the Ascension, the
  coming of the Spirit; the list of the ninth
  volume (1985); `Chapter 31` (2142), Sections 1-7:
  the laws, the Word of God, the Church, apostles,
  prophets and vardapets, the two powers, binding
  and loosing, the councils.
- Slips kept: 770 "the 3 arms", 787 "the 3 sides"
  (four named); 836 "some say 3" nails (four
  names); 1143/1145 a line twice; 1164 "at the
  middle beam of the scales, that is" twice; 1316
  and 1318 "Second" twice; 1604 "the second is
  incomplete" twice; 1655 and 2704 words twice;
  2243 "or the Father speaks, or the Son" twice;
  2425 six things, four named; 2166 "a third law
  too"; 1937 Pentecost "translated fifth"; the
  lists of 2399-2404 (First, Second, Second).
- Read as meant (the modern version mostly so too):
  247, 251-252 `Ի են` the 25th (the modern: 20);
  571 `եժան` 15 days; 1389 `թէ ժամու` 9 hours;
  1334 `յանապական` the desert; 1550 `պարագ` the
  Liturgy; 1579 `որ Ք ամ` as many years; 1739 `ընդ
  իրս` 8 things; 1859 `ն աէ`; 2571 `Կանանց` the
  canons; 2743, 2786 `Է մի` of Jerusalem; 2785,
  2792, 2802 `Ե`, `Զ`, `Է երրորդ` fifth, sixth,
  seventh.
- Unclear, best reading: 865 `թէսըտամեռուկ` read
  `թէ ստամեռուկ`, "lest he be feigning death";
  621 `Անսուաղ` fasting; 1097-1098 the "first
  attempt"; 1544 a clause lost after Gregory;
  1646 and 1935 garbled; 983 an unreadable word
  left out, as the modern does; 2342 the ram "in
  the seas"; 2801 `Պոլոքոնոս` Polychronius (the
  modern: Paul).
- Kept in letters (no Armenian left): the nails
  Atur, Tatur, Gatur, Satnatur; Ochkor, Rakos,
  Lusina, Photina, Berine, Eia, Nikomikos,
  Pothamos, Nesa; kartosh; port, the Arajavor fast,
  the Barekendan, the matagh. `նաւակատիք` is "the
  dedication", as parts 1, 6 and 7; `վիճիլ`
  "vigil".
- References in the running text in digits:
  "chapter 21, number 45" and the like (1127, 1458,
  1464, 1680, 1980, 2265, 2288, 2470, 2479, 2539,
  2590, 2637).
- The headings: `(Պրակ ԺԶ)=Հոգի ...` without the
  `=`; 1667 `Ներսէս Կաթողիկոսն Հայոց` a short
  heading, kept short; 1669 has no end in the
  Grabar, so neither in English.

## English, part 9

Translated 2026-12-31 by Claude from the Grabar, with
the modern version as a help, status `machine`:
`books/english/grigor-tatevatsi/1-girk-harcmanc/09.txt`,
2,864 lines, the check passes, the Contents the same.
Names and terms: `notes/english-names.tsv` (the
councils of the Armenians and their catholicoi, the
false books, the ranks and vestments of the Greek
church).

- What it covers: Sections 8-10 of the ninth volume
  (3-427): the seven councils of the Armenians, Peter
  the head of the apostles, the Armenians apart and
  where they agree with the others; `Chapter 32`
  (430), Sections 12-20, the sins; `Chapter 33`
  (1074), Sections 21-27, the virtues, the gifts of
  the Spirit, the beatitudes; `Chapter 34` (1944),
  Sections 28-35, the seven mysteries. Section 11 is
  missing in the Grabar (10, then 12): kept.
- `ընդ` read as `Ը`, 8, the eight thoughts of
  Evagrius (561 says why seven elsewhere): 512, 557,
  559, 605, 623, 637, 644, 657, 671, 918 (the modern:
  thoughts, no number); 893 `Ղ` read as 6 (six named,
  the modern too); 2450 `բաժան ամեայ` 12 years.
- Read as meant: 1096 `բարկութեամբն` "by his
  goodness"; 1996 `գիտութեան` "ignorance"; 2551
  `քահանացւոյն` the Canaanite woman; 2019 the Frankish
  `կու մկրտեմ` "the I (kou) baptizing"; 2628 `մեծի Ե
  շաբաթին` Great Thursday.
- Slips kept: 627 "From fire" twice (cold, earth
  meant); 830-831 "He who fell with longing" twice;
  1177 an "Eighth" after the "Sixth"; the signs
  15-22 and the steps of love (1340-1376) again at
  1378-1406, as the Grabar repeats them; 1443 and
  1923 "Second" twice; 2021 a clause twice; 2465
  four parts of penance, three named; 1831 "And where
  there is peace." with nothing after; 1837 a half
  line; 2171 "of the body of the soul"; « » unbalanced
  as the Grabar has them.
- The lines `Ա.`, `Բ.` of the beatitudes become `1.`,
  `2.`; `Դ։`, `Զ։`, `Ը։` alone are `4.`, `6.`, `8.`;
  the heading `(Պրակ. ԼԵ)` is `(Section 35)`.

## English, part 10

Translated 2027-01-01 by Claude from the Grabar, with
the modern version as a help, status `machine`:
`books/english/grigor-tatevatsi/1-girk-harcmanc/10.txt`,
3,213 lines, the check passes, the Contents the same.
Names and terms: `notes/english-names.tsv` (the
authors of the sharakans, the services and hymns of
the hours, the rites and who brought them).

- What it covers: Sections 36-56 (3-2207): kinship
  and marriage, the church building and its blessing,
  the dedication, the sounding board, incense, the
  prayers and the hours, tears, the head of the canon
  and the kublas, the Trisagion, the choirs, the
  sharakans and their authors, hard sharakans, the
  voices, the readings, the censer, the lectern, the
  feasts and eves, the fasts (and the Franks), the
  table, wine, Barekendan, the matagh, the rites and
  who brought them; 2208-2330 the index of the Tenth
  Volume (`Chapter 36 from the great index`, 2210);
  Sections 1-7 of the tenth volume (2333-3213): the
  change of man, riches, sickness, the ways, death
  and the agony, mourning, the order for the dead,
  the priest's burial, the grave, the second day.
- Terms: kubla (`գուբղայ`), mesedi, sharakan,
  Barekendan, aghuhats (`աղուհաց`), matagh, orthi,
  proskhume, as in earlier parts; the hymns by their
  first words in English (Let them magnify, the
  Fathers, Have mercy, May it come).
- Read as meant: 1324-1325 `Ֆարտ` fard (odd) and
  `ջուխտ` jukht (even), `ահեակ` left; 2364
  `մտջեն՞՞՞՞՞` "enter"; 1931 `լերան գլուխն` read
  as the 30th chapter; 1020 `Ի Ն եւ Լ ամն` "in the
  50 and 30 years"; 2822 `Ճ նեցաւ` "he contended";
  3069 `կիբրկոն` transliterated, kibrkon.
- Kept as the Grabar has them: 2086/2088 a line
  twice; 2134 a clause twice; 1939 `Պատառ` "A
  morsel." where an Answer stands; 1997 and 3074
  `Պատ` "Ans."; 1814 48 cities of refuge; 2011-2013
  and 2158-2160 lines broken by blanks; lines without
  an end mark (764, 766, 1174, 1178, 1193); « »
  unbalanced (877, 907, 1641, 1967, 2549, 2906).
- The puns on the names of the grave (3097-3106)
  transliterated in parentheses: gerezman, gir, aman,
  geri, gere; shirim, sharzhim, shinim; dirk;
  dambaran.
- `Հարց (Պրակ ԾԶ)` (2128) is `Question (Section
  56)`; the numbers in words of the index (2240-2329)
  become Eleventh, Twenty-second and so on.

## English, part 11

Translated 2027-01-01 by Claude from the Grabar, with
the modern version as a help, status `machine`:
`books/english/grigor-tatevatsi/1-girk-harcmanc/11.txt`,
2,672 lines, the check passes, the Contents the same.
Names and terms: `notes/english-names.tsv` (the
Antichrist's parents and names, the fathers quoted,
purgatory and the place of atonement).

- What it covers: as the modern part 11 below:
  Sections 8-37, the end of the tenth volume and
  Chapters 37-40 from the great index.
- Terms: `քաւարան` "the place of atonement",
  `բերքաթուր` "purgatory"; `Պատ.` "Ans." as in
  part 10; the number alone on line 647 is `1`.
- Read as meant (the modern reads them so too): 403
  `չորքն` the wicked; 966 `ի քարոզին` Chorazin; 1390
  `ԻԶ օրս` six days; 98-99 the acceptable year of the
  Lord, the 12 months; 2018 `ԲԺ. ան` 12 (streams).
- Unclear, best reading: 995 `Դ ղմատերէն`
  transliterated, Dghmateren; 2660 `ԻԼ դարս` "in 7
  ages"; the Antichrist's parents Hrasim and Romeloe
  transliterated.
- Kept as the Grabar has them: 1074 the reign of
  1,000 two hundred 70 and 8 days; 1360 Romans quoted
  as Corinthians; repeats at 683, 829, 1032, 2092;
  1608-1610, 2016-2018 and 2467-2469 Digilib breaks;
  « » that do not match, as the modern notes list
  them; the page mark `686 (1)` in 254 left out, as
  in the modern.
- 438 `(Section 12) Testimonies of the Orthodox.`
  ends with a period, for the Grabar's `։`.


## English, part 12

Translated 2027-01-01 by Claude from the Grabar, with
the modern version as a help, status `machine`:
`books/english/grigor-tatevatsi/1-girk-harcmanc/12.txt`,
86 lines, the check passes, the Contents the same.
No new names.

- What it covers: Section 38, the winepresses of the
  wicked and of the good, the smoke that goes up for
  ever, why the fire has no end and the torment no
  rest; the last part of the book.
- Kept as the Grabar has them: 29 the list goes from
  the third to "seventh"; 32 the repeated half line
  ("was pressed incorruptibly and gave us the
  gladdening wine"); 15 and 35 begin with a small
  letter.
- Read as meant: 23 `նախածանօթ տեսութիւն` the
  foreknowledge of God; 53 `չարփով` in measure; 70
  `մեցաւորքն` the sinners.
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

## Part 4

Translated 2026-12-13 by Claude, status `machine`.
The Grabar was cut into sentences first (1,585
Digilib lines became 3,962; four `։` without a space,
see `books/SOURCES.md`). 3,962 lines on both sides,
blank lines in the same places, `Contents` identical
(57 entries, with `Գլուխ ԺԴ`, `ԺԶ`, `Ժէ`). The title
line is `Հարցումների գիրք · 4/12`.

What it covers (line numbers in both files):

- 3-363 (Պրակ ԼԵ-Խ): the elements: forty-one
  properties of fire, thirty of air; the rainbow,
  the halo, comets, shooting stars, lightning,
  thunder; clouds, rain, snow, hail; the twelve
  winds with their Greek names; whirlwinds and
  earthquakes; the cloud likened to sin and to the
  Virgin; lightning likened to the Holy Spirit.
- 365-752 (Պրակ ԽԱ-ԽԵ): water (thirty properties,
  why the sea is salt, hot springs, springs in the
  mountains, twelve meanings with verses); the earth
  (its name, six meanings, its properties, the
  mountains).
- 753-947 (Պրակ ԽԶ-ԽԷ): plants and trees: their
  uses, why green, flower and fruit, four kinds of
  fruit, taste and smell, the names ծառ and փայտ.
- 948-1372 (Պրակ ԽԸ-ԾԴ): animals: made of the four
  elements, fish and birds, why fish are dumb, the
  kings of the animals, their clothing and weapons,
  why man has none, why harmful beasts were made,
  the serpent's wisdom and why its head is crushed,
  Adam's naming of the animals, his rule over them.
- 1373-1707 (`Գլուխ ԺԴ`, Պրակ ԾԵ-ԾԹ): Paradise: the
  third heaven, its light, that it is incorruptible,
  the tree of knowledge and the fruit Adam ate, that
  its fruit does not decay, that there was no
  begetting in it; the chief creatures and the six
  days. 1707: the end of the fourth volume.
- 1709-1813: the fifth volume, on man: its table of
  contents (forty questions).
- 1815-2214 (Պրակ Ա-Զ): why man was made of earth and
  last, man as a world, his upright shape, the face,
  the place of the senses, why faces are unlike.
- 2215-2630 (Պրակ Է-ԺԳ): the eyes, the head and the
  hair, the four winds and four waters in man, the
  twelve members and the seven chief ones (with the
  planets), the stomach, saliva, the bones (248),
  the joints (365), the veins and sinews; the beard;
  the colours of the skin.
- 2631-2779 (Պրակ ԺԴ): physiognomy: what the hair,
  head, brow, eyes, ears, nose, mouth, voice, neck,
  hands, feet and colour show.
- 2782-3074 (Պրակ ԺԵ-ԺԹ): the powers and parts of
  the soul, the knowing of a man, how the mind rises
  to God, why children learn more easily.
- 3076-3475 (`Գլուխ ԺԶ`, Պրակ Ի-ԻԱ): the soul: neither
  before nor after the body, the seed, providence
  and creation, one soul with three powers; when
  the three powers begin to work in the womb.
- 3476-3707 (Պրակ ԻԲ-ԻԵ): why nine months (a long
  play of numbers), the ages of man by sevens, why a
  child does not stand at once, no offspring of man
  and beast, why there is conception.
- 3708-3852 (Պրակ ԻԶ-ԻԷ): dreams; wisdom, the
  philosopher, the sophist and the wise; genius,
  wisdom and knowledge.
- 3854-3962 (`Գլուխ Ժէ`, Պրակ ԻԸ): the whole man:
  thirty ways he is the image of God (part 5 goes
  on with Պրակ ԻԹ).

Notes on the text and choices:

- The numbering of the questions has gaps and
  repeats: no `Պրակ ԼԷ` (ԼԶ is followed by ԼԸ; the
  heading at 110 ends with `(Պրակ ԼԵ)`); `(Պրակ ԾԱ)`
  twice (1168 and 1183, the same question, after an
  empty `Պատասխան` at 1166); empty `Հարց` and
  `Պատասխան` at 950-952; in the table of contents
  `Քսաներորդ` comes again after `Երեսուն` (1783).
- Numbers in letters are given in words: 248 bones
  (`ԲՃԽԸ`, `մխը`), 365 joints (`յկե`), 128, 238 and
  366 veins (`ճիը`, `մլը`, `յկզ`), forty or eighty
  days (`Խ`, `Ձ`), the ages 7 to 112. The sums do not
  all add up (2493-2578); translated as they stand.
  `թէպէտ` alone where a number belongs is read as
  nine (Թ: 2505, 3540, 3554, 3556, 3559). Kept as
  letters, marked `*`: `գճխը` (2577), `դժզ` (3612),
  `Զ քառասուն` (2525).
- Kept as the text has them, marked `*`: `Յետն`
  mountain (489), `ապավառ` and `եփենոս` (1129),
  `քարց` (1741, 2599), `ծղին` (2510), the veins
  `մեճաս`, `քալասիկ`, `ասայիկ`, `կաթոլիկ`
  (2562-2568), `նանիր` grass (3510), the planets'
  Persian names (2384-2392, as in part 3).
- Word plays on names, translated with a `*`:
  երկիր and երկի՛ր (594-596, 1837), աշխարհ (596),
  ծառ, ծեր, փայտ (938-945), սողուն, անասուն, գազան
  (1046-1050), կատու, խոզ, եզ, առյուծ (1330-1333).
- Readings of words broken in the OCR: `գղթոր` as
  acorn (866), `ամշք` as clouds (1683), `ՉՈրսէ` as
  four (1733), `հող մահուն` as the wind of death
  (1835), `Մարմինն հողմոյ` as earth (1942), `սեւեռումն`
  as genus (2107), `յորս` as four (2304), `Բ.ժան` as
  twelve (2336), `պատրանոց` as neck (2893), `եր(ի`
  (3042), `ՆՌ ինքն` as `առ ինքն` (3473), `շունք` as
  colours (3867), `ա անձինք` as three persons (3913).
  At 1514 and 3237 a `։` stands inside a word
  (`զի՞նչ`, `ընդէ՞ր`) and the split cut the word in
  two; the translation follows the two lines.
- Slips in the Grabar, translated as they stand:
  three colours named, four listed (819); the head
  called the last part of the body (1961); five
  powers each, four listed (2806); obedient and
  disobedient to reason muddled (2866-2867); a
  phrase written twice (3120, 3171); five ways with
  the second not numbered (3127-3143).
- 2135 is an editor's line on Digilib, `բացթողում՝ էջ
  236 (աջ սիւնեակ)`: a column of the printed book is
  missing, and 2137 begins mid-sentence.
- Line 348 is a bare `207` (a page number), copied.
- `մանկութիւն` is `պատանեկություն` (to fourteen) and
  `տղայութիւն` is `մանկություն` in the ages of man
  (3601-3637).
- 133 lines end with ` *` (find them with
  `grep -n ' \*$'`); the check counts them as
  `no_end`, with the headings and the few lines that
  end with `.`, `,` or nothing, as in the Grabar
  (1066, 1224, 1267, 1617, 2386, 3013, 3322, 3533,
  3789, 3865).

## Part 5

Translated 2026-12-23 by Claude, status `machine`.
The Grabar was cut into sentences first (1,597
Digilib lines became 3,825; no `։` without a space
after it, see `books/SOURCES.md`). 3,825 lines on both
sides, blank lines in the same places, `Contents`
identical (45 entries, with `Գլուխ ԺԸ`, `ԺԹ`, `Ի`).
The title line is `Հարցումների գիրք · 5/12`.

What it covers (line numbers in both files):

- 3-589 (Պրակ ԻԹ-Խ): the fifth volume, on man: the
  image and the likeness, man's properties, woman,
  Adam's commandment, the twelve gifts, the ten
  steps of the fall, the skin garment. 590 closes
  the volume (`Կատարումն Հինգերորդ Մատենի`).
- 591-823: the table of contents of the sixth
  volume, on the five books of Moses.
- 824-2687 (Պրակ Ա-ԻԱ): Genesis: Abel, Enoch, the
  ages, the ark, the languages (`ՀԲ`), the
  forefathers, Melchizedek, Lot, Abraham and Isaac,
  Rachel, Joseph, the lion, the bonds, the eternal
  mountains.
- 2688-3127 (Պրակ ԻԲ): Job: his sons, the seven
  trials, the dunghill and the potsherd, the five
  weapons against Satan, why the friends opposed
  him, his years, Job as a type of Adam and of
  Christ, the land of Uz.
- 3128-3638 (Պրակ ԻԳ-ԻԷ): Exodus: Moses and Christ
  in thirty ways, the burning bush, the signs, the
  ten plagues, the magicians, the hardened heart,
  the spoiling of the Egyptians.
- 3639-3711 (Պրակ ԻԸ): the years of the bondage, the
  date of the Exodus, the crossing of the sea, the
  pillar of light, the bones of Joseph.
- 3712-3825 (Պրակ ԻԹ): the manna, as a type of the
  name of God and of the body of Christ.

Notes on the source and the translation:

- Digilib 655-656 (Grabar): an OCR break in the middle
  of a sentence, `Եւ Մովսէս զի։` then `նչ էր
  բարձեալ.`; the two lines are translated as two
  sentences (`Եվ Մովսեսի մասին։` and `Ի՞նչ էր
  վերցրել...`). The Grabar was not changed.
- Line 836 begins with a stray `լ `; the line is
  read as `Յոթ տեսակ ...`.
- Stray `»` and `&` marks of the OCR stay in the
  Grabar and are not copied.
- Numbers written in letters are put in words. The
  doubtful ones carry a `*`: the `ՀԲ` list of
  languages, `եճ եւ իե ամաց`, `ԶՃՌՔ`, the years of
  Job (Ճ, Հ, Ը, ԼԸ, ՄԽԸ), the sums of the years
  from Adam to the Exodus (3259, 2242, 942, 435,
  3279, 4259), the 215 and 144 years in Egypt.
- Slips in the Grabar, translated as they stand: the
  passage on the years of Job and on Job as a type
  of Adam and of Christ is written twice in a row
  (the second time with other spelling and with
  some letters read differently); both are
  translated.
- Lines that end with ` *` (find them with
  `grep -n ' \*$'`): 89. The check counts them as
  `no_end`.

## Part 6

Translated 2026-12-23 by Claude, status `machine`.
The Grabar was cut into sentences first (1,557
Digilib lines became 3,761; no `։` without a space
after it, see `books/SOURCES.md`). 3,761 lines on both
sides, blank lines in the same places, `Contents`
identical (50 entries, with `Գլուխ ԻԱ`, `ԻԲ`, `ԻԳ`).
The title line is `Հարցումների գիրք · 6/12`.

What it covers (line numbers in both files):

- 3-785 (Պրակ Լ-ԼԶ): the sixth volume goes on with
  the ten words of the law, the tabernacle, the
  ark, the table of the loaves and the altar of
  incense, the names on the breastplate, the
  tables of stone, and the shining face of Moses.
  786 is the locked `Գլուխ ԻԱ`.
- 788-2145 (Պրակ ԼԷ-ԾԴ): Leviticus: the offerings
  (the fine flour `նաշիհ`, the oil, the `դորակ`
  measure), their number and meaning, the new
  sacrifices, the rights and the blemishes of the
  priests, the animals, leprosy, the feasts, the
  gifts, the silver and the plague. 2146 is the
  locked `Գլուխ ԻԲ`.
- 2148-3063 (Պրակ ԾԵ-ԿԵ): Numbers: the census and
  the camp, the priests, the spies, Korah and
  Dathan, the ashes of the heifer, the rock and the
  water (ԿԲ), the bronze serpent (ԿԳ), Balaam
  (ԿԴ), and the vows (ԿԵ, from 2887). 3064 is the
  locked `Գլուխ ԻԳ`.
- 3066-3761 (Պրակ ԿԸ-ՀԶ): the Second Law (ԿԸ), the
  great desert, Moses seeing the land (ԿԹ), the
  love of God (Հ), bread and the word (ՀԱ), God's
  benefits (ՀԲ), the prophet's signs (ՀԳ), divorce
  (ՀԴ), the Law for the Gentiles, blessing and
  curse (ՀԵ), and what hangs on the tree (ՀԶ).
  The spoils of war (ԿԶ, 2952) and the cities of
  refuge (ԿԷ, 3019) come just before 3064.

Notes on the source and the translation:

- Numbers written in letters are put in words. The
  doubtful ones carry a `*`: the census sums and the
  counts of the tribes (the line with `ոծ`: the
  literal reading of the numerals gives 603,650 and
  not the known 603,550), the 25 nations, the 40 and
  48 cities, the `ժ`, `իռ` and `բբռ` of the
  senses near the end.
- Words kept in Armenian letters, with ` *`:
  `ապաւառ`, `իմքուֆտ`, `նուարտան`, `ցք`, `րգ`, and
  the names of the vessels and measures that no
  dictionary gives. The terms `դորակ` and `նաշիհ`
  are kept as in the Grabar.
- Slips in the Grabar, translated as they stand:
  `Գադան` for `Դադան`; the line `Գլուխն՝ զմիտքն
  նշանակէ։` (1144) and `Գլուխն նշանակ է մտաց`
  (2941) are ordinary lines, not locked ones; one
  line (3710) ends with `՝`; some letters are
  misread by the OCR.
- Lines that end with ` *` (find them with
  `grep -n ' \*$'`): 182. The check counts them as
  `no_end`.

## Part 7

Translated 2026-12-23 by Claude, status `machine`.
The Grabar was cut into sentences first (1,209
Digilib lines became 3,643; two `։` have no space
after them, see `books/SOURCES.md`). 3,643 lines on
both sides, blank lines in the same places,
`Contents` identical (63 entries, with `Գլուխ ԻԴ` to
`ԻԹ` and `Լ`). The title line is
`Հարցումների գիրք · 7/12`.

What it covers (line numbers in both files):

- 3-374 (Պրակ ՀԷ-ՁԲ): the end of the sixth volume:
  the blessing, God's anger, the two testaments, the
  blessings of Moses, the body of Moses, God's
  speeches and the names of the Creator (ՁԲ, 361).
- 375-484: the list of the seventh volume (Joshua,
  Judges and the four books of Kingdoms). 486 is the
  locked `Գլուխ ԻԴ`.
- 487-1016 (Պրակ Ա-Է): Joshua (Ա from 520), the
  fleece and Samson (Է, 866); 778 is the locked
  `Գլուխ ԻԵ`.
- 1017-2229 (Պրակ Ը-ԻԹ): 1 to 4 Kingdoms: Samuel,
  Saul, Dawid, Solomon, Elijah, Elisha and the
  captivities (Ը from 1019). Locked lines: `Գլուխ ԻԶ`
  (1017), `ԻԷ` (1290), `ԻԸ` (1694), `ԻԹ` (2056).
- 2230-2531 (Պրակ Լ-ԼԵ): the sevens of Daniel
  (Լ, 2230), the canon of the Bible (ԼԱ, 2262), the
  counts of the years from Adam to Christ (ԼԳ, 2415;
  ԼԴ; ԼԵ, 2519). 2530 ends the seventh volume.
- 2532-3643: the eighth volume, on the Incarnation:
  the list of its topics (2532-2653); 2654 is the
  locked `Գլուխ Լ`; then the Preface (2655) and
  Պրակ Ա-ԺԵ: God is faithful, mercy and justice, the
  genealogy of the Virgin and Joseph (Գ, 2846), her
  holiness, the angel's good news, the greeting, her
  seven words, `Աստվածածին` (Է, 3150), the times of
  the Incarnation (Ը, 3197), why the Word and not
  the Father, the birth from the womb, the birth of
  Christ, the Only Begotten and the First-born,
  `Հիսուս` (ԺԳ, 3514), the Anointed, and the ways of
  union (ԺԵ, 3602).

Notes on the source and the translation:

- Numbers written in letters are put in words. The
  doubtful ones carry a `*`: the Adam-to-the-Armenian
  era sum `ՐԹՃՀԶ` and `ՏՃԿԹ` are kept in letters;
  `ՐՃ ԼԸ` (5,138) is read as it stands, while the
  later sum `ՐՃՂԸ` is 5,198; `ՐՄ ԿԳ` is kept in
  letters; `ԼՌ` is read as 30,000; `ՍՄ ԽԲ` as 2,242.
- Slips in the Grabar, translated as they stand:
  `Զաքար` for `Աքար` (722), `Դադան` for `Դաթան`; the
  lines about Paul in Acts and Eli are repeated
  (about lines 790-792); the numbering `Հինգերորդ
  երրորդ`; `ԻԹ գլուխ Լ համարն` for 4 Kingdoms;
  the heading `(Պրակ. Թ)` has a dot, kept; two
  Jeroboams spelled `Րոբովամ` and `Ռոբովամ`
  (translated Երոբովամ and Ռոբովամ); in the years
  of the kings the two sums disagree (Solomon
  reigns 40 years and lives 52 and 70 in two
  places); `Երկրորդ` stands for `Երրորդ` in the six
  kinds of birth (the second is repeated, 3445); the
  `Սողոմոնի` for `Սողոմէ` among the three sisters;
  the `Ելի`, `Ղևի` of the two genealogies.
- Words kept or guessed, with ` *`: `գայլախաղ`,
  `երաստանք`, `խորիսխ`, `գզաթ`, `զրեկանս`,
  `վակաս`, `ժժ`, `յողոգոմեանն`, `Նաքարկիտ`,
  `ա՞. Ք ՃԻԹ`, `նավակատիք`, `պրոպատիկ`, `Ռաղմանասար`
  (the Grabar has a Latin `R` there, written in
  Armenian letters), and many OCR-damaged lines
  in the preface of the eighth volume and in the
  last part (the union).
- The six words of the acrostic on `Հիսուս` (about
  line 3560) cannot be kept in Armenian; the six
  lines are translated, and the initials no longer
  spell the name.
- Lines that end with ` *` (find them with
  `grep -n ' \*$'`): 358. The check counts them as
  `no_end`.

## Part 8

Translated 2026-12-23 by Claude, status `machine`.
The Grabar was cut into sentences first (834 Digilib
lines became 2,810; no `։` lacks a space after it,
and one line that was only `։` was joined back, see
`books/SOURCES.md`). 2,810 lines on both sides,
blank lines in the same places, `Contents` identical
(26 entries). The title line is
`Հարցումների գիրք · 8/12`.

What it covers (line numbers in both files):

- 3-523 (Պրակ ԺԶ-ԻԵ): the end of the eighth volume,
  on the Incarnation: soul and body as the likeness
  of the union (ԺԶ), the difference, the incomplete
  age and old age, why male (Ի, 137), the book in
  hand and the cross on the head, Adam's handwriting,
  the feast of the Nativity and Theophany, the
  circumcision and baptism (ԻԵ).
- 524-971 (Պրակ ԻԶ): the Cross.
- 972-1155 (Պրակ ԻԷ): the incorruptible body of
  Christ. 1156-1374 (Պրակ ԻԸ): the hells.
  1375-1480 (Պրակ ԻԹ): Great Saturday.
- 1481-1682 (Պրակ Լ): the resurrection.
  1683-1789 (Պրակ ԼԱ): the ascension. 1790-1982
  (Պրակ ԼԲ): the coming of the Holy Spirit; 1983
  ends the eighth volume.
- 1985-2141: the ninth volume, on the New Law and
  the Church: the list of its fifty-six topics.
  2142 is the locked `Գլուխ ԼԱ ի մեծ ցանկէն`.
- 2148-2810 (Պրակ Ա-Է): the laws and the new
  blessing (Ա), the Word of God and the many books
  (Բ, 2193), Christ the head and the foundation of
  the Church, the one catholic Church and its
  members (Գ, 2267), the first servants of the Church
  (Դ, 2397), the two powers (Ե, 2541), the canon,
  binding and loosing (Զ, 2592), the councils up to
  the seventh (Է, 2717; 2810 ends it).

Notes on the source and the translation:

- Slips in the Grabar, translated as they stand:
  `Գ թեւ` (three arms, about line 770) and `Գ
  կողմն` (about 787) list four items; `Երկրորդ` is
  repeated (about 1316 and 1318); line 1143 repeats
  the idea of 1145; the `Եօթներորդ` in the sixth
  line of the sevens of the Holy Spirit; in the list
  of the ninth volume the numbers `Երեքտասներորդ`,
  `Եօթնեւ Ժ`, `Ութեւ Ծ`, `Իննեւ Ծ`, `Քսանեւ`
  (for 24) are damaged and are read by their place;
  `Ե երրորդ` and `Ե զատիկ` in the five Passovers.
- Numbers written in letters are put in words
  (`ՅԺԸ` as 318, `ՃԾ` as 150, `ԲՃ` as 200, `ՈԼԶ` as
  636, `ԳՃԿԵ` as 365).
- Words kept in Armenian letters, because the OCR or
  the Grabar do not allow a reading: `Անսուաղ`,
  `թեսըտամեռուկ`, `Գայիսոն`, `Ոչքոր`, `Ռաքոս`,
  `Ատուր/Թատուր/Գատուր/Սատնատուր`, `Լուսինա`,
  `Փոտինա`, `Էիա`, `Նսա`, `Փոթամոս`, `վիճիլ`,
  `գճի`. The line `Վասն Կանանց Հարցումն` (2587)
  is read as `Կանոնի մասին`.
- Terms used throughout: `անգոսնելի` as
  `արհամարհելի`, `անանգոսնելի` as `անարհամարհելի`,
  `տուտ` as `պոչ`, `ահեակ` as `ձախ`, `պատարագ`
  stays `պատարագ`.
- Many lines are OCR-damaged and are translated as
  well as they can be; they carry ` *`. Lines that
  end with ` *` (find them with `grep -n ' \*$'`):
  400. The check counts them as `no_end`.

## Part 9

Translated 2026-12-23 by Claude, status `machine`.
The Grabar was cut into sentences first (904 Digilib
lines became 2,864; no `։` lacks a space after it
and no line is a stray fragment). 2,864 lines on
both sides, blank lines in the same places,
`Contents` identical (30 entries). The title line is
`Հարցումների գիրք · 9/12`.

What it covers (line numbers in both files):

- 3-197 (Պրակ Ը-Թ): the councils of the Armenians,
  and Peter as the head of the apostles.
- 198-431 (Պրակ Ժ): why the Armenians are set apart,
  and the comparison with the Latins, the Syrians
  and the Greeks. 430 is the locked `Գլուխ ԼԲ ի
  մեծն ցանկէն`.
- 432-1073 (Պրակ ԺԲ-Ի): the sins. 1074 is the locked
  `Գլուխ ԼԳ ի մեծ ցանկէն`.
- 1076-1760 (Պրակ ԻԱ-ԻԶ): the virtues: faith, hope,
  love, the four human virtues, the gifts of the
  Spirit. 1767-2000 (Պրակ ԻԷ-ԻԸ): the beatitudes, and
  the seven sacraments of the Church (1944 is `Գլուխ
  ԼԴ Ի մեծ ցանկէն`, copied as it stands).
- 2004-2203 (Պրակ ԻԹ): baptism. 2205-2235 (Պրակ Լ):
  confirmation. 2237-2459 (Պրակ ԼԱ): the Eucharist
  (water in the cup, the one wafer, the sop of
  Judas, the people's communion).
- 2461-2575 (Պրակ ԼԲ): repentance. 2577-2640 (Պրակ
  ԼԳ): the last anointing. 2642-2801 (Պրակ ԼԴ): the
  orders of the priesthood. 2803-2864 (Պրակ ԼԵ):
  marriage.

Notes on the source and the translation:

- Slips in the Grabar, translated as they stand:
  `Է երորդ` (line 5) is read as `յոթ`; line 627
  says `Ի հրոյ` (fire) for the cold, earthy sadness;
  `Երկրորդ` is repeated (1442-1443 and 1923); lines
  1340-1362 are repeated at 1378-1400 and are
  translated again; `Ղ են պարագայք` (893) is read as
  six; `Ութներորդ` follows `Վեցերորդ` at 1177, so
  the seventh is missing; line 1022 has `նախանձն`
  twice; `Թ երանութիւնք ... ընդ են` (1769) is read
  as `ըստ էության ութն են`; line 1096 `բարկութեամբ`
  is put as `բարությամբ` (with `*`); `ԴԶ` (1434) as
  forty-six; `Քանզի՞` (2324) as `Քանի՞`; the
  repentance is said to have four parts (`Դ`, 2465)
  and three are listed; `Վասն բացեալ Պատառին`
  (2399) is read as `թացեալ`; the Armenian-era year
  `ՃՀԴ` (line 25) is put as `ՃՀԴ թվականին (725)`
  (the era plus 551).
- Numbers written in letters are put in words.
- Words kept in Armenian letters, because the OCR or
  the Grabar do not allow a reading: `Գօրտոսակ`,
  `Կիրակոսակ`, `ուրբաթազեն`, `աղուհաց`,
  `մաստություն`, `ճիռա`, `եզով`, `Մարկարաու`,
  `ստանձնովի` and `ձեռքբերովի` (for `յանձնառական`
  and `մակստացական`), `մաղզմա`, `նափորտ`, `կոպար`,
  `դորակ`, `նարոտ`, `հոմ`, `բազպան`, `մեսսեդի`.
- The Frankish `կու` of the baptismal formula (`ես
  կու մկրտեմ`, 2017-2023, 2213) is kept as it
  stands. In 2019-2020, 2023 and 2028 the Grabar has
  no « » and none are added.
- Many lines are OCR-damaged and are translated as
  well as they can be; they carry ` *`. Lines that
  end with ` *` (find them with `grep -n ' \*$'`):
  169. The check counts them as `no_end`.

## Part 10

Translated 2026-12-23 by Claude, status `machine`.
The Grabar was cut into sentences first (1,054
Digilib lines became 3,213; no `։` lacks a space
after it). 3,213 lines on both sides, blank lines in
the same places, `Contents` identical (31 entries).
The title line is `Հարցումների գիրք · 10/12`.
Lines that end with ` *` (find them with
`grep -n ' \*$'`): 393. The check counts them as
`no_end`.

What it covers (line numbers in both files):

- 3-2207 (Պրակ ԼԶ-): the end of the ninth volume's
  matter: kinship and marriage, then the church
  building, prayer, the hours, incense, tears, the
  Trisagion, the hymns (shaṙakans) and their authors,
  the psalms, the reading of Scripture, the censer,
  the Sabbath feasts, the fasts, the blessing of the
  table, the offering (mataɫ) and the blessing rites.
- 2208-2330: the table of contents of the tenth
  volume. 2210 is the locked `Գլուխ ԼԶ ի մեծ
  ցանկէն`.
- 2333-3213 (Պրակ Ա-Է): the tenth volume on the
  dress and change of man, illness, the ways,
  death, the dying, mourning, the funeral rite, the
  priest's burial, the grave and the second day.

Notes on the source and the translation:

- `(Պրակ. ԼԶ)` at line 3 has a dot. The Contents
  regex `PRAK_RE` in `scripts/nxgir_reader.py` now
  accepts `(Պրակ. X)` too (with a test), so the
  Grabar and the translation give the same list.
- Slips in the Grabar, translated as they stand:
  line 1157 has an unmatched « »; 2111-2112 repeat
  `Երրորդ, զիւղ անոյշ մատուցանեմք։`; 1018 (`Ի Ն եւ
  Լ ամն`) and 2134 are garbled; 2008-2010 and 2166
  are Digilib breaks; `մտջեն՞՞՞՞՞` is OCR garbage,
  read as `մտնեն`; 2243 has the heading `Տասներորդ
  հատոր`; `Խը` (48) is put as forty-eight; `ԻԱ
  գլուխն` is read as `քսանմեկերորդ գլխում`; 2549
  has a stray `»`; 2906 an unmatched « ».
- The hymn authors' names are kept as in the Grabar.
- Words kept in Armenian letters because the OCR or
  the Grabar do not allow a reading: `Ֆարտ`, `ահեակ`,
  `ջուխտ`, `Հոլաթևյան`.

## Part 11

Translated 2026-12-25 by Claude, status `machine`.
The Grabar was cut into sentences first (818 Digilib
lines became 2,672; two `։` lacked a space, after a
broken OCR character). 2,672 lines on both sides,
blank lines in the same places, `Contents` identical
(34 entries). The title line is `Հարցումների գիրք ·
11/12`. Lines that end with ` *` (find them with
`grep -n ' \*$'`): 68. The check counts them as
`no_end`.

What it covers (line numbers in both files):

- 3-160 (Պրակ Ը, Թ): the end of the tenth volume:
  the third, seventh, thirtieth and yearly days of
  the dead, the Monday after Easter, the blessing of
  graves and of houses.
- 162-437 (`Գլուխ ԼԷ`, Պրակ Ժ, ԺԱ): the souls after
  death (what they know, whether they pray, how they
  appear) and their abodes: six opinions, and the
  right-hand and left-hand tabernacles.
- 438-665 (Պրակ ԺԲ, ԺԳ): thirty testimonies that the
  reward comes only at the Judgement, then the
  opponents' testimonies and the answers.
- 666-913 (Պրակ ԺԴ, ԺԵ): that there is no purgatory
  of fire (the Franks' `բերքաթուր`): fifteen proofs,
  then their arguments and the answers.
- 915-1090 (`Գլուխ ԼԸ`, Պրակ ԺԶ): Satan bound for a
  thousand years, the Antichrist (birth, names, the
  number, his deceits), Gog and Magog, Enoch and
  Elijah, his reign of three and a half years.
- 1092-1845 (`Գլուխ ԼԹ`, Պրակ ԺԷ-ԻԸ): the first and
  second resurrection, the thousand years, the
  twenty-four elders, the white robe, the palm, the
  crown, the censer and the harp, the trumpet, the
  resurrection of the body (all at once, how the
  soul knows its body, the seeds, the seven
  adornments, immortality, all members, the age of
  thirty), what remains after the end, the renewal of
  creation, the falling stars and the heaven rolled
  up like a scroll.
- 1846-2672 (`Գլուխ Խ`, Պրակ ԻԹ-ԼԷ): the Second
  Coming and its signs, the fire, the Cross and why
  it does not decay, the Judgement: the hour, the
  throne, the valley of Jehoshaphat, the judges,
  those judged, the sentence, the witnesses, the
  books, the just judgement, eternal punishment, the
  scales, and how long the Judgement lasts (six
  hours).

Notes on the source and the translation:

- There is no Պրակ ԻԵ in the Grabar: ԻԴ (1588) is
  followed by ԻԶ (1697). Both files give the same
  Contents.
- Slips in the Grabar, translated as they stand:
  1074 gives the Antichrist's reign as Ռ երկերիւր Հ
  եւ Ը (1,278 days); 1360 quotes Romans as
  Corinthians; repeats at 683 (`ի դժոխս ի դժոխս`),
  829 (`որ զգեցեալք`), 1032 (`նեռն գտանիցէ`) and
  2092 (`թէ Քրիստոս`); 647 is only `Ա`; 1608-1610
  and 2016-2018 are Digilib breaks. « » that do not
  match are kept as in the Grabar (365, 519, 579,
  747, 865, 900, 1446, 1887, 2062, 2168, 2469,
  2666).
- Readings: `ԻԶ օրս` (1390) read as six days;
  `ԻԼ դարս` (2660) kept as `ԻԼ`; `ի քարոզին` (966)
  read as Chorazin; `չորքն` (403) as `չարքն`;
  `օդիք` as sheep; `Պատ.` and `Պատաս։` kept as the
  Grabar abbreviates them. All carry ` *`.
- Words kept in Armenian letters: `բերքաթուր`
  (purgatorium), the names of the Antichrist
  (`արնավիմե`, `անթեվիոս`, `տիտան`, the garbled
  `Դ ղմատերեն`), his father `Ռոմելոե`, and
  `Հռասիմ`.

## Part 12

Translated 2026-12-25 by Claude, status `machine`.
The Grabar was cut into sentences first (30 lines
became 86). 86 lines on both sides, `Contents`
identical (2 entries). One line ends with ` *` (49).

What it covers: Պրակ ԼԸ, the winepresses of the
wicked and of the good (Revelation 14), the smoke
that goes up for ever, why the fire has no end, and
why the torment has no rest. The Digilib text of the
book ends here.

Notes: the list of winepresses goes from the third
to the seventh (29) with no fourth to sixth, and
line 32 repeats `անապական ճմլեցաւ եւ ետ մեզ
ուրախարար գինի`: both translated as they stand.

