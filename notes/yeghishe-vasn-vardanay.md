# Եղիշէ · Վասն Վարդանայ: notes

Working notes on Yeghishe's *Վասն Վարդանայ եւ Հայոց
պատերազմին* (`books/grabar/yeghishe/1-vasn-vardanay/`,
two parts, from Digilib book 150) and its modern
Eastern Armenian translation. The source and the
sentence split are in `books/SOURCES.md`.

## Part 1 · translation

`01.txt`, 1,036 lines, translated line for line on
2026-12-18 by Claude in fifteen chunks (36-80
lines), each run through the check of
`TRANSLATION_GUIDE.md`. A machine draft, not read by
a person. The check on the whole part: lines,
blank lines and locked lines match, no `եւ`, no
Latin letters, no added marks, no lost `։`;
Contents 5 = 5.

| Lines | What |
|------:|------|
| 1-35 | Title, the request of Դավիթ Երեց Մամիկոնյան, the list of the seven chapters, the preface |
| 37-117 | Chapter 1, Ժամանակը: the Sasanians, Yazdegerd II's war with the Greeks and the Kushans, the mages' advice, the edict, Գարեգին's martyrdom |
| 118-555 | Chapter 2: the essay on the mind, the trial of the Christian soldiers, Դենշապուհ's census, Mihrnerseh's letter (Zurvan, Ormizd, Arhmn), the bishops at Artashat and their answer, the nobles called to Ctesiphon, their feigned apostasy, the edict of the mages |
| 556-935 | Chapter 3, the union of the Church: the reproach of the Christians in the army, the fight at Անգղ, Ղևոնդ Երեց, the revolt, the letter to Theodosius, Marcian's refusal, the battle by the Kur and Lopnas, the Huns' pass, Vasak's ravaging of Ayrarat, Yazdegerd's false edict of tolerance |
| 936-1036 | Chapter 4, Vasak of Syunik's betrayal: his companions, the false priests, the two Vasaks, the levies at the Chor pass, Mihrnerseh's questions, Մուշկան Նյուսալավուրտ |

## Choices

- The verse numbers start the lines as in the
  Grabar, and so does a leading `*`; the `*` inside
  a line (Digilib's marks for notes it does not
  give) is left out, as it cannot be tied to a word
  of the translation.
- The chapter headings: `յեղանակ` is `եղանակ`
  (`Առաջին եղանակ՝ Ժամանակը`). `contents()` in
  `scripts/nxgir_reader.py` now reads `եղանակ` as
  well as `յեղանակ`, so the translation has the
  same four chapter entries as the Grabar
  (`test_contents_of_modes_in_modern_spelling`).
- The list of the seven chapters in the preface
  keeps the space before `՝` in `Առաջին ՝` (line
  10), as in the Grabar: without it the line would
  be read as a chapter heading.
- Line 557, `1Երրորդ յեղանակ`: Digilib's stray `1`
  is kept (`1Երրորդ եղանակ`).
- Digilib's `՟` (lines 163, 365) and `-` around an
  aside become `-`; its backquote (lines 508, 620)
  is left out.
- The «» of the Grabar stay where they are; none
  added (line 235 says թերևս without them).
- Persian words of the text stay: յաշտ, դեն,
  մազդեզն, ատրուշան, մոգպետ, մովպետան մովպետ,
  դարանդարձապետ, հազարապետ, վզուրկ, հրամատար,
  քրպիկար, փանդամ, գոմեզ, յազ, զանդիկ, կեշտ,
  փուշտիպան, ղակիշ, սալար, զյան (Persian for loss,
  line 669).
- Names in their modern form: Հովսեփ, Յազկերտ,
  Միհրներսեհ, Դենշապուհ, Վասակ, Ներշապուհ Ռմբոսյան,
  Ատոմ Գնունի, Ղևոնդ, Արշավիր Արշարունի,
  Սեբուխտ, Մուշկան Նյուսալավուրտ, Գադիշո, Գյուտ,
  Մանեճ, Շմավոն, Ընջուղ, Վարազշապուհ, Տրդատ,
  Թեոդոս, Մարկիանոս, Անատոլ, Եղփարիոս; places as
  in the Grabar where there is no common modern
  form (Մարդոյաղ, Գռեալ, Թավասպարան).
- Proper names in capitals in the lists of
  bishops (lines 272-291) and nobles (439-448)
  stay in capitals.

## Doubts, for the review

- Line 548, `Պատրուճակք մի՛ մեռցին անյազ`: read as
  ընտանի կենդանիները (animals for slaughter); the
  word is not clear.
- Line 549: `շնջրիք` read as ջրասամույրներ.
- Line 551: `ըստ կապճաթիւ մոխրաչափ կարգին` is given
  word for word (կապճով համրած մոխրաչափ կարգ); its
  sense is not clear.
- Line 137, `Թագաւոր ոչ զիւրն միայն տացէ պարտիս`:
  read as debts; the king answers for the ruin of
  others too.
- Lines 141 (`ընդաճէր`) and 873 (`անդաճել`): read as
  քննել.
- Digilib's `*` before a word (636 of them in this
  part) marks notes it does not give: a variant
  reading may hide behind some of them.

## How to do the next part

Part 2 (`02.txt`, 377 lines before the split): cut
it into sentences in the same way (`SOURCES.md`),
then translate it with these choices. Chapters 5-7
follow (the Persian attack, the battle of Avarayr,
the long troubles, the prisoners and the women);
`contents()` should find the remaining `յեղանակ`
headings.
