# Giwt Arahezatsi · Թուղթ առ Վաչէ

## Source

- Grabar: `books/grabar/giwt-arahezatsi/1-tught-vache/01.txt`
- Modern Armenian: `books/ashkharhabar/giwt-arahezatsi/1-tught-vache/01.txt`
- Digilib: [book 1519](https://www.digilib.am/book/1519/)
- One part (1/1), one letter from Giwt Arahezatsi to Vache.

The Digilib text was split into 85 numbered sentences and 24
paragraphs. The resulting source and translation each have
114 lines, including titles and paragraph breaks. Only line
breaks were changed in the Grabar file; its wording was not
edited.

## Translation · completed

Translated as one chunk, covering numbered sentences 1–85.

The letter praises Vache, king of Caucasian Albania, for his
Christian faith and his role in preserving the church. It
recalls the conversion of King Urnayr and the events
associated with Trdat and Gregory the Illuminator, then
compares Vache's spiritual victory with biblical examples.
The latter part uses elaborate comparisons with the morning
star, the moon and the sun, and ends with a request for
continued friendship and a blessing.

The translation is a machine draft, not a human-reviewed
edition. It is registered as `machine`.

## Translation choices and review notes

- **Աղուանք / Աղուանից աշխարհ** is rendered as **Աղվանք /
  Աղվանից աշխարհ**: the historical Caucasian Albania, not
  the modern country of Albania.
- **Ուռնայր** and **Վաչէ** are rendered as Ուռնայր and Վաչե.
  The historical names and references should be checked
  against a scholarly edition.
- **Արուսեակ** is rendered as **առավոտյան աստղ**. The
  passage's comparison of Vache with the morning star, moon
  and sun is rhetorical and cosmological; specialist review
  may refine the terminology.
- **Ապողովն** is understood as Apollo and rendered Ապոլոն.
- **յաստրան** is understood as astronomy and rendered
  աստղագիտություն.
- **զրեահք** is read as զրահք (armour) and rendered զրահ.
- **Գադիրովն** is an uncertain place name and is retained
  phonetically as Գադիրովն.
- **մենքենայս** in sentence 67 is unclear; the translation
  gives the general sense as the enemy's evils. Check the
  reading against the Digilib scan or another edition.
- **պարապեալ** in sentence 85 is context-sensitive; the
  translation renders it as remaining devoted/occupied in
  Christ's love. A human reviewer should check the nuance.
- Sentence 61 begins `61Ապա` in the Grabar source, with no
  space after the number. This source irregularity is kept;
  the translation uses normal spacing.
- Four sentence endings in the source use ASCII colons
  instead of Armenian full stops: sentences 38, 57, 72 and
  74. The translation uses the modern Armenian full stop
  `։` at the end of each sentence.
- The source has no Armenian full stop immediately followed
  by a non-space character.

## Structural check

- 114 source lines and 114 translation lines.
- 85 numbered sentences, numbered consecutively 1–85.
- All blank lines align.
- No locked lines were changed (there are no locked section
  markers in this letter).
- No old spelling `եւ`, Latin letters, or extra guillemets
  or square brackets in the translation.
- Every translated sentence ends with `։`.
- The source file's wording was preserved; only line breaks
  were changed to put one sentence on each line.

## Next part

This work has one part (1/1). No further part is listed in
`books/LIBRARY.tsv`.

## Test execution

The structural checks above were reproduced against the source
and translation files. The repository commands
`ruff format scripts/ tests/`, `ruff check scripts/ tests/`,
`python3 -m pytest`, and
`scripts/check-limits.py --site --record` were not run:
the execution environment could not clone GitHub, and
`ruff` is not installed. No test result is claimed.
