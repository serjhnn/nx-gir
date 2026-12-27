# Fonts of the web reader

Bundled so the pages load nothing from other sites.
`../fonts.css` names them; the font list in the
reader's text settings chooses between them, for the
text of the books only.

| Files | Font | License |
|---|---|---|
| `noto-*` | Noto Serif Armenian | SIL OFL 1.1, `OFL-noto-serif-armenian.txt` |
| `garamond-*` | EB Garamond | SIL OFL 1.1, `OFL-eb-garamond.txt` |
| `oldstandard-*` | Old Standard TT | SIL OFL 1.1, `OFL-old-standard.txt` |
| `baskerville-*` | Libre Baskerville, Latin letters of the parallel lines when the book font is Arian Grqi | SIL OFL 1.1, `OFL-libre-baskerville.txt` |
| `arian-grqi-*` | Arian Grqi | Free license of Ruben Hakobyan (Tarumian), `Arian-AMU-license.txt` |
| `arian-serif-*` | Arian AMU Serif | the same |
| `faulmann-*` | Faulmann, by Dare-demo Iie (2020) | no license file; fonter.am: "free to download and free to use, personally or commercially" |
| `geghagrutyun-*` | Armeniapedia Geghagrutyun, by Raffi Kojian (2016) | no license file; fonter.am: "free to download and free to use, personally or commercially" |
| `tumanian-*` | Tumanian's Handwriting, by Ruben Tarumian (2005) | no license file; the author (tarumian.am/?p=2243): "Տառատեսակը կարող եք ազատորեն ներբեռնել եւ անվճար գործածել" (free to download and use) |
| `freeserif-*` | GNU FreeSerif, Armenian letters only | GPL 3+ with the font exception, `FreeFont-license.txt` |
| `bolorgir-*` | nxGir Bolorgir, our own, made from Noto Serif Armenian and Noto Serif | SIL OFL 1.1, `OFL-bolorgir.txt` |
| `dzeragir-*` | nxGir Dzeragir, our own: the letters of a scribe (Walters Ms. W.541, CC0 images) | SIL OFL 1.1, `OFL-dzeragir.txt` |
| `dzeragirthin-*` | nxGir Dzeragir Thin: the same letters, the strokes thinner | the same, `OFL-dzeragir.txt` |
| `imfell-english-*`, `imfell-dwpica-*` | IM Fell English and IM Fell DW Pica, the Latin italics only (`@fontsource/im-fell-english`, `@fontsource/im-fell-dw-pica` 6.0.0): the English of a translation in Dzeragir Thin and Dzeragir, not in the font list | SIL OFL 1.1, `OFL-im-fell.txt` |
| `grenze-*` | Grenze Gotisch, the Latin letters only (`@fontsource/grenze-gotisch` 6.0.1): the English of a translation in Geghagrutyun, not in the font list | SIL OFL 1.1, `OFL-grenze-gotisch.txt` |
| `noto-syriac-*` | Noto Sans Syriac (Estrangela), the Syriac letters only (`@fontsource/noto-sans-syriac` 5.3.0): for the Syriac book's lines, not in the font list | SIL OFL 1.1, `OFL-noto-sans-syriac.txt` |

The Arian fonts are the .ttf files of
`arian-grqi.zip` and `arian-amu-serif.zip` from
fonter.am (fonts/arian-grqi, fonts/arian-amu-serif),
renamed but otherwise as they came: their license
(Armenian, from the zips) lets anyone copy and share
them with the license beside them, and asks that a
changed font not use the names Arian, AMU or
Tarumian; their name tables also cite the SIL OFL
1.1, with the Reserved Font Name Arian AMU.

Faulmann is FaulmannFont.ttf of `faulmann.zip` from
fonter.am (fonts/faulmann), renamed but otherwise as
it came. It has no license of its own beyond the
copyright line "(c) Dare-demo Iie, 2020"; it is here
on fonter.am's terms quoted above.

Geghagrutyun is ArmeniapediaGeghagrutyun.ttf of
`armeniapedia-geghagrutyun.zip` from fonter.am
(fonts/armeniapedia-geghagrutyun), renamed but
otherwise as it came, on the same terms: only the
copyright line "Copyright (c) 2016, Raffi Kojian".
It has the Armenian letters and digits, no
punctuation, Latin or Cyrillic.

Tumanian's Handwriting is
ArTar_TumanianDzeragir_U.ttf of
`tumanian-dzeragir.zip` from fonter.am
(fonts/tumanian-dzeragir), renamed but otherwise as it
came. It carries "Copyright (c) 2005 by Ruben
Tarumian. All rights reserved."; its terms are the
author's words quoted above.

The Arian, Faulmann, Geghagrutyun and Tumanian files
here are .woff2: the .ttf of the zips packed as woff2
(fontTools, `TTFont(f).flavor = "woff2"`), with
nothing else changed: the same outlines, names and
license lines (checked glyph by glyph), at 40 to 50
percent of the size. The `.ttf` was 272 KB for Arian
Grqi, the default book font, and is 97 KB now.

The Noto, EB Garamond, Old Standard and Libre
Baskerville (`@fontsource/libre-baskerville` 6.0.1,
latin and latin-ext, 400, 400 italic and 700) files are the
woff2 files of the Fontsource npm packages
(`@fontsource/noto-serif-armenian`,
`@fontsource/eb-garamond`,
`@fontsource/old-standard-tt`, version 5.3.0),
renamed. The FreeSerif files are cut from
FreeSerif.ttf, FreeSerifItalic.ttf and
FreeSerifBold.ttf of Debian's `fonts-freefont-ttf`
(20211204) with fontTools, keeping U+0530-058F and
U+FB13-FB17:

```sh
pyftsubset FreeSerif.ttf --flavor=woff2 \
  --unicodes=U+0530-058F,U+FB13-FB17 \
  --layout-features='*' \
  --output-file=freeserif-400-normal.woff2
```

nxGir Bolorgir is made by `scripts/render-font.py`
(run it again after changing it; it takes about a
minute and a half): each letter of Noto Serif
Armenian (and the Latin letters, digits and
punctuation of Noto Serif, from the files here) is
drawn big, made wider and lower, thinned to its
middle line and written again with a broad pen at
35°, as in a bolorgir manuscript; the picture is
traced back to curves with potrace. Being made
from Noto, it is under the OFL like Noto, with a
name of its own (Noto has no Reserved Font Name).
The script needs scipy, scikit-image, fonttools,
brotli and potracer (pip), and nothing else here
does.

nxGir Dzeragir is made by
`scripts/render-scan-font.py` from the letters in
`sources/w541/` (how they were taken from the
manuscript is in `sources/w541/README.md`): each is
traced with potrace, its width measured on its body
so that tails and hooks reach over the letters
beside it, as written. Every letter in it is the
scribe's: the capitals are the red initials that
open his sentences (`sources/w541/capitals/`; Ռ
and Ց, which he never writes as initials, from
the Silver Gospels, W.542, `sources/w542/`; Ղ Ջ
Ր, in neither, composed from his Ո and Լ, and
Ջ from nxGir Bolorgir's, leaned like his hand),
all
scaled by one factor and set on the baseline, their
strokes widened to the weight of his text and
slanted 17 degrees to lean like his small letters
(the initials are written finer and upright; the arms of his Վ,
written short, drawn longer); the capitals not
found yet are his small letters drawn bigger. ։ is
two of his dots, and his և (the word եւ
as one sign) stands for a typed ե ւ (liga).
His small letters that lean apart from the rest
(ծ ք ը թ ջ less, ա տ ս more) are slanted to his
16 degrees.
His ւ, written high, is set down to the line, and
his ծ, written big, made smaller, as tall as
his ն, its strokes widened a little. օ and Օ,
which he never wrote (he writes աւ), are drawn
with a broad pen in his weight and slant, like the
marks below. ֆ and Ֆ, which he never wrote
either, are drawn with his own nib, as the digits
are (below), in the modern form: an S through
the stem, a small loop at the top left, the bowl
at the right on the line, a hook back to the
left at its foot; ֆ's stem going below the line
like his փ. What else
he never wrote (Latin letters) is not in the font; the reader shows it
in Noto, the next font in the stack. The punctuation he does not give (՝ ՛ ՞
՜ , ; « » - ֊ ( ), and : as his ։) is drawn with
a round pen of his weight and slant
(`sources/w541/marks/`), so it is as heavy as his
letters. The digits 0-9 are drawn with his own pen
by `scripts/render-scan-digits.py` (and ֆ Ֆ): a
broad nib
of the size and angle measured on his letters
(51 by 21 pixels at 120 per x-height, held at 12
degrees), swept along old-style figures (0 1 2 as
tall as his small letters, 6 8 rising, 3 4 5 7 9
below the line), at his 16 degrees, the pen
pressed a little unevenly and the edges moved a
little, like his ink.

nxGir Dzeragir Thin is made in the same run: each
letter picture loses `THIN` (10) pixels off each side
of its strokes before tracing, keeping a thin core of
every stroke so hairlines and tail ends stay; the
widths are the full letters', so the spacing is the
same.

An English translation (`lang="en"`) has its own
Latin face beside each book font (`--book-en` in
`../style.css`, the faces at the end of
`../fonts.css`): Libre Baskerville with Arian Grqi
(the same face as for all its Latin letters),
IM Fell DW Pica Italic with Dzeragir, IM Fell English
Italic with Dzeragir Thin, Grenze Gotisch with
Geghagrutyun; the other book fonts have Latin
letters of their own that match. The IM Fell and
Grenze files are the woff2 files of their Fontsource
packages, renamed, as they came.
