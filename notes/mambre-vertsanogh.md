# Mambre Vertsanogh · Մամբրէի վերծանողի ճառք

## Source

- Grabar: `books/grabar/mambre-vertsanogh/1-charq/01.txt`
- Modern Armenian: `books/ashkharhabar/mambre-vertsanogh/1-charq/01.txt`
- Digilib: [book 1520](https://www.digilib.am/book/1520/)
- One part (1/1), containing five sermons.

The source was split into 647 numbered sentence lines across five
sermons. The Grabar and translation each have 670 lines, including
titles and paragraph breaks. The source wording was preserved;
only line breaks were changed to put one numbered sentence on each
line.

## Translation · completed

All five sermons were translated in chunks:

- Sermon A, lines 1–210: 203 numbered sentences (the source
  numbering skips 202).
- Sermon B, lines 211–472: 258 numbered sentences.
- Sermon C, lines 473–566: 90 numbered sentences.
- Sermon D, lines 567–601: 31 numbered sentences.
- Sermon E, lines 602–670: 65 numbered sentences.

The sermons cover Lazarus's resurrection, the entry into
Jerusalem, and the Nativity and Baptism. The translation is a
machine draft, not a human-reviewed or scholarly edition. It is
registered as `machine`.

## Translation choices and review notes

- The source numbering is preserved, including the missing
  sentence number 202 in the first sermon. It is not silently
  renumbered.
- The source has a trailing `*` after sentence 186 in the second
  sermon. The trailing marker is documented but omitted from the
  translation; the guide retains leading asterisks, and each
  translated sentence must end with `։`.
- The fifth sermon contains several `Ç` and `È` characters from
  a damaged character encoding, apparently standing in for
  quotation delimiters. The words were translated without copying
  those artifacts. Check them against the Digilib scan.
- Place-name forms and the text's own etymologies of Bethany,
  Bethphage, Jerusalem and Zion should be checked against a
  scholarly edition; some of these are rhetorical interpretations
  rather than modern linguistic etymologies.
- The text contains dense theological vocabulary and argumentation,
  especially in the fourth and fifth sermons: the Trinity, the
  distinction of nature and person, the procession of the Holy
  Spirit, the divine and human natures, and baptism. A reviewer
  familiar with Classical Armenian and historical theology should
  check these passages carefully.
- The historical and biblical references, including the
  interpretations of the Lazarus narrative and the Palm Sunday
  events, need human review.

## Structural check

- 670 Grabar lines and 670 translation lines.
- 647 numbered sentences across five sermons.
- Sentence counts by sermon: 203, 258, 90, 31 and 65.
- All blank lines align.
- No locked lines occur in this text.
- No old spelling `եւ`, Latin letters, guillemets or square
  brackets remain in the translation.
- Every numbered translated sentence ends with `։`.
- No Armenian full stop in the source is immediately followed by a
  non-space character.
- The source's sentence-186 asterisk marker is documented; the
  trailing marker is omitted from the translation.
- The Grabar wording was preserved; only line breaks changed.

## Next part

This book has one part (1/1). No further part is listed in
`books/LIBRARY.tsv`.

## Test execution

The line-count, numbering, blank-line alignment, spelling,
character and sentence-ending checks were run against the branch
files. The repository commands `ruff format scripts/ tests/`,
`ruff check scripts/ tests/`, `python3 -m pytest`, and
`scripts/check-limits.py --site --record` were not run in this
environment. No test result is claimed.
