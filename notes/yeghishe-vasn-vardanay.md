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

## Part 2 · translation

`02.txt`, 1,224 lines, translated line for line on
2026-12-18 by Claude in twenty chunks (55-70
lines), each run through the check of
`TRANSLATION_GUIDE.md`. A machine draft, not read by
a person. The check on the whole part: lines,
blank lines and locked lines match, no `եւ`, no
Latin letters, no added marks, no lost `։`;
Contents 4 = 4. Every line keeps the Grabar's
leading verse number and `*` marks.

| Lines | What |
|------:|------|
| 1-57 | Title, chapter 5 heading; the army at Artaz and the list of the nobles, Vardan's speech, gifts to the poor soldiers, the Persians in Her and Zarevand, Առանձար's raid |
| 58-181 | Vasak's false envoys; Ղևոնդ Երեց's sermon (the Fathers, Moses, Phinehas, Elijah, David); baptism and communion in the night; the army's cry |
| 183-262 | The Persian order of battle with the elephants and the Մատյան գունդ, Vardan's four divisions on the Տղմուտ, the battle of Avarayr, Vardan's death, the names and counts of the fallen, Mushkan's despair, Vasak's new oaths |
| 264-363 | Chapter 6: the fort and its 213 martyrs, Joseph and Ղևոնդ taken, Բակ, the people in the strongholds, the raids from Տմորիք and Խաղտիք, Հմայակ's death, the Huns, Ատրորմիզդ marzpan, the clergy brought to the court |
| 366-487 | The edict of tolerance, the nobles go to the court, the trial: the letters with Vasak's seal, Sahak's answer, the banquet, Vasak stripped, his death in prison, the epitaph |
| 489-665 | Chapter 7: the war with the Kushans and Բել the Hun, the priests at Nyushapuh, the mobed's vision and conversion, his baptism, the supper and the elder Արշեն |
| 667-959 | The mobed's exile, the khuzhik, the priests dragged in the desert, the disputes with Դենշապուհ and Մովան (the sun, fire, the physician), Արշեն's death, the martyrdom of the six, the terrors of the guards, the relics, the list of the martyrs |
| 960-1081 | The disciples Խորեն and Աբրահամ: their trial, ears and noses cut, Shahul; Խորեն's death; Աբրահամ's return to Armenia and his life |
| 1083-1172 | The names of the 35 nobles in prison, their nine years, Yazdegerd's death, the two sons, Peroz, the king of the Aghvank's revolt and retreat, the nobles' release delayed |
| 1175-1224 | The women of the martyrs and prisoners; the closing prayer |

### Choices

- The choices of part 1 hold: names in their
  modern form, Persian words kept, the `*` inside
  a line left out, a leading `*` kept, Digilib's
  stray `1` kept (`1Յոթերորդ եղանակ`, line 491;
  `1ՆԱԽԱՐԱՐՆԵՐԻ ԱՆՈՒՆՆԵՐԸ`, line 1083).
- Line 960, `1ԴԱՐՁԵԱԼ ... ԱՇԱԿԵՐՏԱՑ2 ՆՈՑՈՒՆՑ3`:
  the `1` is kept, the `2` and `3` (note marks)
  left out, like the inner `*`.
- The `* Վեցերորդ յեղանակ` heading keeps its `*`
  (`* Վեցերորդ եղանակ`).
- `Մուշկան Նիսալաւուրտ` of this part is
  Մուշկան Նյուսալավուրտ, as in part 1.
- Kept as in the Grabar: Մատյան գունդ, հրասախ,
  քրպիկար, համակդեն, խուժիկ (the man who saved
  the relics), մայպետ, Մովպետան մովպետ, կեշտ,
  the books of the mages (Համակդեն, Ամպարտքաշ,
  Բոզպայիտ, Պահլավիկ, Պարսկադեն, Պետմոգ), դարի
  թիր, ռատ յազել, քաշկեն, դորակ, հրոտից ամիս,
  Կուրան, Մակուրան, Հեճմատակներ, Թավասպարներ,
  Խիբիովան, Խայլանդուրներ.
- Digilib's `՟` before a reply (line 572) is `-`;
  its backquotes (lines 634, 723) are left out;
  its words split by a space (`եթ է` 432, `թ է`
  867, `իբրե ւ` 1131, `յիշէի ն` 299) and glued
  (`որպէսառեր` 702) are read as one word or two.
- Line 257: a subject the Grabar leaves out is
  added in parentheses, `(բժիշկը)`.

### Doubts, for the review

- Lines 191 and 730, `յանաշխարհիկս`,
  `զանաշխարհիկ`: read as անհայրենիք.
- Line 222, `մնայր գազանացն Արտաշրի`: read as
  ապավինում էր Արտաշիրի գազաններին.
- Line 288, `յապաժոյժ`: թուլացած.
- Lines 434 and 693, `փուրսիշ`: քննություն;
  693 and 730, `շկաւթակ առնել`: աքսորել (a
  guess).
- Line 437, `կամար`: գոտի; `գումարտակ`: մանյակ.
- Line 506, `անձուկ լաշկարաւ վատախտարակ արարեալ`:
  given close to the words.
- Line 580, `ապարասան`: անպարկեշտ (a guess).
- Line 604, `ռբունայն` (a pledge): գրավական.
- Line 690, `նածրացւոցդ`: նազովրեցիների.
- Line 746, `թրուշայ`: ապակի (a guess).
- Line 754, `Մովան անդերձապետ`: read as
  հանդերձապետ.
- Lines 823 and 828: Ղևոնդ answers about his own
  illness (`վասն իմ`), though Դենշապուհ spoke of
  another man (805); kept as it is.
- Line 976, `ի դիպահոջն արքունի`: արքունի պատժի
  տակ (a guess).
- Line 1003, `մաւտ կտրել`: արմատից կտրել.
- Line 1046, `միւսովս`: սրա մյուս
  ճանապարհորդությամբ (a guess).
- Line 1066, `չպատրի մեռեալ ի կարասի`: given word
  for word; the sense is not clear.
- Line 1167, `հազար երդ`: հազար ծուխ.
- Line 1170, `ի տաճար մտանել յարքունիս`: given
  word for word.
- Line 1184, `փսիրայ`: խսիր; 1186, `խախամոքք`:
  խոհարարներ (a guess); 1188, `աւշնան`:
  անձեռոցիկ (a guess).
- Line 1211, `ճիպռանց`: ճպուռներին (cicadas, as
  the song shows); 1215, `բարակք`: hunting dogs.
- Line 1216, `Բնագրաւք յիշատակեցան`: given word
  for word.
- Digilib's `*` (547 in this part) marks notes it
  does not give, as in part 1.

## The review

Both parts are translated. What is left is a
person's reading of the two `machine` drafts
beside the Grabar, starting with the doubts above.
