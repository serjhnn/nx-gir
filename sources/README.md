# Sources

Copies of the sources used for the Grabar helper data,
so every entry can be checked by hand, and the scan
behind a book typed from print.

## abrahamyan-1959/

Աշոտ Գ. Աբրահամյան, «Հայ գրի և գրչության պատմություն»,
Երևան, 1959, 416 pages. Scanned copy on the Internet
Archive: <https://archive.org/details/Abrahamyan>
(scan leaves 61-63, 300 ppi).

The pages of the chapter «Համառոտագրություն»
(abbreviations), cut from the scan:

| File | What is on the page | Kind in `abbreviations.tsv` |
|------|---------------------|-----------------------------|
| `page-111.jpg` | the 7 sacred names in երկաթագիր, nominative and genitive; պ = պէս; ք = քան | `sacred`, `part` |
| `page-112.jpg` | more ք = քան; ը = ընդ; կ = կամ; one-letter names (Գ°, Յ°, …) | `part`, `name` |
| `page-113.jpg` | two-letter words (թւ, վս, ամ, …); three and more letters (թգր, վրդ, եպկս, …); names (Եգս, Դւթ, …) | `word`, `name` |
| `page-114.jpg` | more names (Գրգր, Թրս, …); the -ութիւն endings and their case forms | `name`, `ending` |

Notes from reading the scans:

- The book spells Israel the old way, Իսրայէղ
  (abbreviated ԻԷՂ, genitive ԻՂԻ).
- Letters that were hard to read: վսյ (վասնորոյ),
  ճշտ (ճշմարիտ), Գգիկ (Գագիկ), զւր (զինուոր). Check
  them on `page-113.jpg` and `page-114.jpg`.
- The book has the mark (a line) over every short form;
  `abbreviations.tsv` leaves it out.
- The book says there are hundreds of abbreviations and
  gives only examples, so the list is not complete.

The pages are copied here only for checking the data.

## wiktionary/

`pativ-mark.wikitext`: the English Wiktionary entry for
the mark «՟» (<https://en.wiktionary.org/wiki/՟>), source
text as of 2026-10-21. It cites Tumanyan's grammar, p. 19.
Used for: յԱյ (յԱստուծոյ), Ավ (Աստուծով), -ութէ (-ութենէ),
and as a second source for ած, այ, ամ, սբ, պտ, -ութի and
-ութե. Its text is under CC BY-SA 4.0
(<https://creativecommons.org/licenses/by-sa/4.0/>).
Note: it gives Այ = Աստուածոյ, while Abrahamyan gives
աստուծոյ; the list uses Աստուծոյ.

## Vocabulary: Wiktionary via kaikki.org

`grabar/vocabulary.tsv` and `grabar/forms.tsv` are
built by `scripts/fetch-vocabulary.py` from the Old
Armenian entries of the English Wiktionary, as
extracted by kaikki.org (wiktextract):
<https://kaikki.org/dictionary/Old%20Armenian/>.
The extract is 48 MB, so no copy of it is kept here:
the TSV files keep the headword, part of speech and
glosses of every entry, and each one can be checked at
`https://en.wiktionary.org/wiki/<word>#Old_Armenian`.
The download date is at the top of both files. Their
text is under CC BY-SA 4.0
(<https://creativecommons.org/licenses/by-sa/4.0/>).

To update, run `scripts/fetch-vocabulary.py`; do not
edit the files by hand.

## Armenian meanings: the Armenian Wiktionary

`grabar/vocabulary-hy.tsv` is built by
`scripts/fetch-vocabulary-hy.py` from the dump of the
Armenian Wiktionary
(<https://dumps.wikimedia.org/hywiktionary/latest/>,
`pages-articles.xml.bz2`, 40 MB, so no copy is kept
here). The download date is at the top of the file.
Its text is under CC BY-SA 4.0
(<https://creativecommons.org/licenses/by-sa/4.0/>);
each row can be checked at
`https://hy.wiktionary.org/wiki/<entry>`.

The entries are modern Armenian, in the reformed
spelling. `wiktionary/hy-astvats.wikitext` is one of
them, as of the dump of 2026-10-01: the page աստված,
with its classical spelling in `{{why|աստուած}}`, the
part of speech `{{-hy-գո-}}` and the meanings on the
`#` lines. The script matches our Grabar headwords to
the entries by that spelling, by the title, or by
simple spelling rules (`reform()` in the script).

To update, run `scripts/fetch-vocabulary-hy.py`; do
not edit the file by hand.

## N: no source yet

Entries marked `N` in `abbreviations.tsv` were read from
the letters and the grammar in nx-gir (e.g. ամցն =
ամենեցուն) and are not from a published source, so there
is no copy here. When a source turns up, add its copy
here and change the mark.

## shahnazareants-1859/

`taregirk-1859.pdf`: Տարեգիրք Սմբատայ Սպարապետի,
Paris 1859, edited by K. Shahnazareants (public
domain), 267 PDF pages (5.4 MB), the scan made by
Google and put on the Internet Archive by Robert
Bedrosian: <https://archive.org/details/SmbatGrabarTaregirk1859>
(file `Smbat_grabar_taregirk_1859.pdf`, copied
unchanged on 2026-11-15).

The text of `books/grabar/smbat-sparapet/2-taregirk/`
was typed from it: printed pages 21-141 are PDF pages
26-156 (pages 51-60 scan 41-50 a second time, so a
printed page p is PDF page p + 5 up to page 45 and
p + 15 after it). The 50 words that were hard to read
are in `notes/smbat-sparapet-taregirk.md`, by printed
page; check them here. The rest of the book (the
editor's preface and notes, and Vahram Rabuni's
history of the Rubenians) is not in the library.

## oskeporik-1746/

Գիրք որ կոչի Ոսկեփորիկ, by Գրիգոր Տաթեւացի,
Constantinople 1746 (printed by Աբրահամ Թրակացի), 594
PDF pages (83 MB, page images only), on the Pan-Armenian
Digital Library: <https://arar.sci.am/dlibra/publication/413589/edition/382182>
(file `voskeporik1746.pdf`, downloaded 2026-12-18). The
PDF is not kept here (too large for git); fetch it from
that page.

`typed/p0060.txt` ... `p0119.txt`: PDF pages 60-119
(printed pages 58-117), typed by Claude from the scan
for the OCR (`ocr/README.md`), not yet checked by a
person. Pages 60-79 were typed from nothing; 80-119
are the tuned model's output corrected by hand. One printed line per line, with the page
number and catchword as the last line. How they are
typed:

- The letters as printed, with the abbreviation mark
  ՟ after the first letter under it: վ՟ս, ն՟ց, ո՟պ,
  որ՟պ (both are printed). Every mark on pages
  60-119 was checked against the scan.
- The cut endings after թ:
  թ՟ի (-թիւն, the ն not printed), թ՟ին (ն printed),
  թ՟իք, թ՟իս; թ՟բ for -թեամբ; թ՟ե, թ՟են, թ՟եց for
  -թեան, -թենէ, -թեանց.
- ՚ի is kept as printed, also joined: ՚իվ՟ր.
- The ligature for եւ is typed եւ, the capital Ե+ւ
  sign Եւ (Իսկ where the print has Իսկ); a word
  broken at the line end keeps its `-` where the
  print has one.
- Chapter headings in small capitals and the
  decorated initials are left out (pages 63, 78, 96,
  101); plain large initials are kept as letters.
- The signature letter at the foot (Զ, Է, Ը) is kept
  between the page number and the catchword.
- Some readings of the scan are guesses where it is
  blurred (pages 96, 97, 112). Check against the scan
  before using these pages as text for the library.

`ocr/p0003.txt` ... `p0059.txt`, `p0270.txt` ...
`p0594.txt`: the rest of the book read by the model
`osk_abbr7` (`ocr/README.md`), one printed line per line
as Tesseract found them, then corrected by Claude from
the scan with the conventions of `typed/`: pages 3-59
are retyped in full (the model read them poorly); on
pages 270-594 the pages the model could not read are
typed and its worst lines corrected, but many words
are still wrong (the progress is at the head of the
commit messages). The book in the library,
`books/grabar/grigor-tatevatsi/4-oskeporik/`, is
built from these pages (`books/SOURCES.md`).
Pages 1-2 are the binding and a blank leaf.

## lastivertsi-1963/

`lastivertsi-grabar-1963.pdf`: Պատմութիւն Արիստակիսի
Լաստիվերցւոյ, Yerevan 1963, the critical edition by
Karen Yuzbashyan, 157 PDF pages (12.5 MB, 300 ppi, black
and white), on the Internet Archive (put there by Robert
Bedrosian): <https://archive.org/details/LastiverttsiGrabar1963>
(file `Lastiverttsi_grabar_1963.pdf`, copied unchanged on
2026-11-17).

Used to test and tune the OCR (`ocr/`): a second book with
a different typeface from the Smbat scan, with the
manuscript variants (the apparatus) in small print under
the text. The text in `books/grabar/aristakes-lastivertsi/`
(from Digilib) is the same critical edition, and is the
reference the OCR is scored against. Pages are not typed
from this scan.

## glakavank/

What the 3D model of Glakavank (the monastery of
Karapet above Mush, `web/models/glakavank.js`) is built
from, copied on 2026-11-25:

| File | What it is |
|------|------------|
| `lynch-1901-fig155-south.jpg` | H. F. B. Lynch, *Armenia: Travels and Studies*, vol. 2 (1901), Fig. 155, "Monastery of Surb Karapet from the South" (PDF page 242): the walls, the round tower, the two cones, the slope |
| `lynch-1901-church-south-west.jpg` | the same book, "Church of Surb Karapet from South-West" (PDF page 243): the belfry over the porch, the hall, the graves |
| `lynch-1901-fig158-two-chapels.jpg` | the same book, Fig. 158, "The Two Chapels at Surb Karapet" (PDF page 251): the banded drums, the cones, the cross roofs |
| `before-1915-church-south-west.jpg` | a photograph before 1915 (photographer not named), the church from high in the south-west: the two stages of the belfry, the checkered base, the earth roof, the slender drums; from Nune Movsisyan's blog (below) |
| `before-1915-church-three-views.jpg` | three photographs before 1915 put together on the same blog page: the church from the south-west and twice from the west (the belfry and the cones) |
| `plan-hewsen-2001-commons.png` | the plan, drawn by Yerevantsi after R. Hewsen, *Armenia: A Historical Atlas* (2001), p. 206; Wikimedia Commons, `File:Surb_Karapet_Monastery_plan.png`, CC BY-SA 4.0 |

Lynch's book (public domain) is the scan on the
Internet Archive:
<https://archive.org/details/armeniatravelsst02lync>
(`armeniatravelsst02lync.pdf`); the photographs are cut
from it, in grey. His text on the monastery is on
pp. 176-181: the gate on the west, the long line of
buildings on the south, the belfry and porch faced with
white marble, the two chapels on the east "with their
polygonal towers and conical roofs", the flat roof of
the church, the terrace and cemetery outside the walls,
the height (about 6400 feet).

The two photographs above come from the page «Մշո Ս.
Կարապետ» (2013) of Nune Movsisyan's blog,
<https://movsisyannune.com/2013/08/13/%D5%B4%D5%B7%D5%B8-%D5%BD-%D5%AF%D5%A1%D6%80%D5%A1%D5%BA%D5%A5%D5%BF-%D5%BE%D5%A1%D5%B6%D6%84%D5%A8/>
(copied on 2026-11-25; its text is not copied). Its
text, from the book «Տարոնի պատմական հուշարձանները»,
adds: the belfry domed on eight columns, with four
bells; the martyrium 10 by 6 m and 15 m high; the
cells of two floors on the north and the west; the
cross-yard (Խաչբակ) behind the church, the graves of
the abbots; the Harutyun chapel in the south-west
court, walled with stone.

Measured from the plan at about 0.085 m a pixel: the
hall 23 by 28 m (16 columns), the chapels 20 m deep.
Not in any source, estimated from the photographs: the
heights, the size of the enclosure (about 104 by 84 m),
the round towers at the corners, where in the court
the Harutyun chapel stood.

## w541/

Walters Art Museum, Baltimore, Ms. W.541, Gospels,
on paper, early 17th century: the hand behind the
font nxGir Dzeragir (`scripts/render-scan-font.py`).
The page images (600 dpi masters) are on OPenn,
<https://openn.library.upenn.edu/Data/0020/Data/WaltersManuscripts/W541/>;
the Walters waived all rights to them (CC0, 6
February 2013; the older CC BY-NC-SA line inside
the files is replaced by that). `w541/README.md`
tells how the letters were taken.

| File | What it is |
|------|------------|
| `page-163.jpg` | image 163, a whole page, made smaller |
| `letters/<hex>.png` | each small letter, the average of its copies |
| `letters.tsv` | the letters, how many copies, from which pages |
| `capitals/<hex>.png` | each capital: the red initials, the average of their copies |
| `capitals.tsv` | the capitals, how many copies, from which pages |
| `marks/`, `marks.tsv` | punctuation and digits the manuscript does not give, drawn by Claude in the scribe's weight (the digits with his measured nib, `scripts/render-scan-digits.py`) |

## w542/

Walters Art Museum, Ms. W.542, the Silver Gospels,
on OPenn like W.541 (the same terms): two capitals
of nxGir Dzeragir that W.541 never writes as
initials, Ռ and Ց. `w542/README.md` tells how they
were found.

| File | What it is |
|------|------------|
| `capitals/<hex>.png` | Ռ and Ց, one copy each, the red ink of the page |

## chronicle-of-edessa/

The Syriac text behind
`books/grabar/anonymous-edessa/1-zhamanakagrutiun/`:
the Chronicle of Edessa, as typed by the Digital
Syriac Corpus from I. Guidi, *Chronica minora* I
(CSCO, Scriptores Syri III.4, Paris 1903), which was
edited from the one manuscript, Vatican Library,
Vat. sir. 163, ff. 1r-6v (about 540).

| File | What it is |
|------|------------|
| `chronicle-of-edessa.tei.xml` | the TEI edition of the Digital Syriac Corpus (James E. Walters; CC BY 4.0, the Syriac text public domain), from <https://gist.github.com/davidamichelson/cb639232c3b286fd6824efd73880c882>, as it came |

The manuscript's pictures are at
<https://digi.vatlib.it/view/MSS_Vat.sir.163>
(canvases 15-26 hold the text; the other two sets of
photographs show blank leaves). They are marked "all
rights reserved", so they are not kept here. Guidi's
edition is scanned at
<https://archive.org/details/chronicaminorapa00guid>,
Hallier's (Leipzig 1892, with a German translation)
at <https://archive.org/details/TexteUndUntersuchungenZurGeschichte>,
and B. H. Cowper's English (1864) is at
<http://www.tertullian.org/fathers/chronicle_of_edessa.htm>.

## tz/

The time zone database (IANA tz, version 2026e, as
installed in `/usr/share/zoneinfo/`): `zone.tab`,
each zone and its country, and `links.txt`, the L
lines of `tzdata.zi` (other names of a zone). For
`web/zones.tsv`, the visit counter's countries
(`scripts/make-zones.py`). Public domain.

## noravank/

`facade-west.jpg`: the west facade of the two-storey church at
Noravank (Surb Astvatsatsin, 1339), straightened from one of
our own drone photographs (`p08`, 2025) for the Blender model
(`blender/noravank.py`). The photo was placed in a flight-video
reconstruction (COLMAP), its camera taken from there, and the
wall seen straight on by projecting it onto a vertical plane
through the foot of the wall; the slight shear this leaves was
removed using the facade's axis of symmetry. 140 pixels per
metre (scale of the model: about 7.5 m per unit, 15%); the
axis is at column 500 and the ground at row 1470.

`belfry.jpg`: the belfry's cone of the same church, unrolled
from eight of our drone photographs (the angle across, the
height down; 150 px per metre, rows 9.2 to 16.4 m). Each photo's
camera was placed in the flight-video model; the belfry's
axis and height in the photos' own frame were found by making
the photographs agree (the flight video places it 3 m away
in the model's frame), so the image is a self-consistent skin
of the cone, not a measurement of where the belfry stands.
The sector no photo sees is filled from the arches beside it
(the decoration repeats every 30 degrees). Only the cone is
used; the band is plain stone in the model.

Painting the long walls from the photographs
(`blender/noravank_fit.py --bake`) was tried and not kept: with
the photos' camera poses a few tenths of a metre off, some
cameras paint ground and cars onto the walls. The images are
not in the repository; the tool and `MAIN_FACES` in
`blender/noravank.py` stay, and `baked()` is false without
them, so the model uses its plain walls.

The proportions of the two-storey church at Noravank (blender/
noravank.py, `two_storey()`) were also checked against a hand-drawn
elevation of its east end with a floor-plan inset, seen on
Pinterest ("Norawank, drawing"; the maker and the terms are
unknown, so the picture is not kept here). From it: a plan about
1.5 times longer than wide, east and west arms equal and the
north and south arms a third as long, the gable's eaves at about
6.1 m and apex at 8.5 m, the arcade just above the ridge (about
2 m high), a cone of about 4 m on a cornice at 11.3 m, and the
two flights of steps meeting at a landing about 1 m wide. The
scale is the 6 m width of the lower box.

A ground-level photograph of the same east end (seen on
Instagram, `hayastanov`, January 2025; not kept here, the terms
are unknown) was used to measure, on the plane of the east wall
(four corners known, straightened by a homography, 15% scale
uncertainty as everywhere): the cross in the gable (centred, 5.5 to
6.8 m, arms 1.0 m wide), the carved stepped frame round the upper
door (2.2 m wide, to 4.5 m, a tab to 5.3 m), the arched frame
(1.25 m wide, to 4.6 m), the upper door (0.76 m wide, sill on the
landing at about 3.0 m), the tall blind arches at 1.3 to 1.9 m
each side, the lower door (0.8 m wide, 1.2 m high, the arched
frame to 1.9 m, relief figures in the arch), the flights (feet 2.3 m
from the middle, landing 0.8 m wide), the carved stele on a block
by the south wall and a carved panel by the north flight.

The cross-arm gables (`arm_gable()` in blender/noravank.py) were
measured on our own drone photograph p06 of the north one: a single
rectangular window (about 0.6 x 1.25 m) in the middle in a stepped
frame with a band below it, a cross (about 1.1 m across, 1.6 m
tall) inside a round blind arch that follows the gable, two tall
narrow blind arches on each side and a pilaster at each edge. The
south gable is built the same, as the north one's window is in the
middle and the church looks two-fold symmetric. A ground photo of the
south gable (see above) seemed to put its window 1.5 m east of the
middle, which came from straightening it with corners that did not
all lie on the gable plane, so it was set aside. A rounded bay fills
each inside corner of the crossing.

`ref-N-p06.jpg`: our drone photograph p06 straightened onto the
north wall of the two-storey church (10 x 10 m around the
wall, 100 px per metre; `noravank_fit.py --rectify`). Only what
lies on the wall is true to scale; the roofs and the belfry are
smeared. The photo's camera was re-solved from five known points
of the north gable (`blender/noravank_cam_p06.json`, error 2 to 11 px),
because the pose from the combined reconstruction was 20 to 60 px
off there. `noravank.py --refs=DIR` puts the camera with the photo
as background, and this image on a plane at the north wall, in the
.blend (hidden in renders).

The names p00 ... p19 used in `blender/noravank.py` and
`notes/noravank.md` are the user's 20 drone photographs
`259.jpg` ... `278.jpg`, in that order (p00 = 259.jpg,
p08 = 267.jpg, p19 = 278.jpg). `f0001` ... `f0124` are the
frames of the flight video `GX010081_stabilized_001_1_1.mp4`
at 6 a second. Neither is in the repository.

## koriun/

The three editions of Koriun's *Վարք Մաշտոցի* that
Digilib (book 252) gives beside Abeghyan's, which is
the one in the library (`books/grabar/koriun/`). Kept
here so they can be compared; not on the site. Each
is cut one sentence a line as the library's text is,
and has a machine translation into modern Armenian,
line for line (Claude, 2027-01-01, not yet read by a
person; the check of `TRANSLATION_GUIDE.md` passes):

| Grabar | Translation | Edition |
|--------|-------------|---------|
| `grabar-matevosyan.txt` | `ashkharhabar-matevosyan.txt` | A. Matevosyan, Yerevan: on Digilib the same text as Abeghyan's but for its heading |
| `grabar-ananean.txt` | `ashkharhabar-ananean.txt` | H. P. Ananean, Venice: paragraphs numbered 1.-94., some readings of its own |
| `grabar-fntglean.txt` | `ashkharhabar-fntglean.txt` | G. Fntglean, Jerusalem, 1930: no chapter marks, old `՚ի`, some misprints |

How they differ from Abeghyan's and the readings to
check: `notes/koriun.md`.

