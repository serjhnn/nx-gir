# Sargis Pitsak · Ժամանակագրութիւն

## Source

- Grabar: `books/grabar/sargis-pitsak/1-zhamanakagrutyun/01.txt`
- Modern Armenian: `books/ashkharhabar/sargis-pitsak/1-zhamanakagrutyun/01.txt`
- Digilib: [book 317](https://www.digilib.am/book/317/)
- One part (1/1), a Middle Armenian chronicle in 30 dated entries,
  from 1187 to 1310.

The source and translation each have 38 lines. The source's dated
entries use ASCII colons as sentence marks; the translation ends
sentences with `։`. The last three lines are manuscript and edition
references. The source wording and line breaks were preserved.

## Translation · completed

All 30 dated entries and the three bibliographic lines are translated.
The translation is a machine draft, not a human-reviewed edition.
It is registered as `machine`.

## Translation choices and review notes

- The year numbers, section marker `[1]`, and line breaks are kept.
  The bracketed source word in the 1285 entry and parenthesized day
  numbers are rendered in the sentence without square brackets.
- The 1276 entry has no verb before Smbat's location in the Grabar;
  `(գտնվում էր)` is supplied to make the modern Armenian sentence whole.
- The place name Սմլմաւթ (1266), the name Խիաթատին (1243), and the
  1281 wording about Mangu Tamur becoming khan at Hems need review
  against a scholarly edition.
- The 1275 entry repeats Barsegh's death, and both statements are
  translated. The 1297 entry likewise preserves the second dated event.
- The names and some spellings in this short chronicle are Middle
  Armenian forms; a reviewer should check them against the manuscript
  and a historical source. The phrase `ծուռ զատիկն` (1292),
rendered as a late Easter, also needs checking.

## Structural check

- 38 Grabar lines and 38 translation lines.
- Blank lines and the locked `[1]` line align.
- The source has 39 ASCII colons and no Armenian full stops.
- The translation has no old spelling `եւ`, Latin letters, extra
  square brackets or guillemets.

## Next part

This book has one part (1/1). No further part is listed in
`books/LIBRARY.tsv`.

## Test execution

- Translation structure check: passed (38 lines; line and blank
  structure, locked marker, spelling, Latin letters, marks, endings
  and contents all pass).
- `scripts/check-limits.py --site --record`: completed; 292 book files,
  321.9 MB site, 65 s build.
- `python3 -m pytest`: could not run because `pytest` is not installed.
- `ruff format` and `ruff check`: unavailable because `ruff` is not
  installed.
