# Կնիք հաւատոյ: working translation notes

Work: Կնիք հաւատոյ (The Seal of Faith), compiled in the time
of Komitas Aghtsetsi. Digilib book 1586, four parts, nine
catalogued sections. These notes are for the side-by-side
Grabar and modern Eastern Armenian texts, not for the
published book card.

## Part 1 · 01.txt

The Grabar was split into 889 sentence-level lines. The
translation has the same line count and blank-line positions.

Coverage: the opening table of ten doctrinal topics; the
preface on the incomprehensibility of the Holy Trinity;
patristic testimonies and excerpts on the Trinity and the
Incarnation; and the extended dialogue between Basil and
Apollinaris on Christ's body, soul, mind, suffering and
human nature.

The florilegium restarts its numbering with each cited
author. Preserve that numbering. The reader's Contents
uses the lines beginning with `1` as author/source headings;
the source and translation have matching heading positions
(21 entries in this part).

### Translation choices

- Use modern Eastern Armenian reformed spelling: `և`,
  never `եւ`.
- Render `Բան` as `Բան` when it means the divine Logos;
  in the opening list's `Բան Առաջին` etc., render it as
  `խոսք`.
- Keep `բնություն` for nature, `անձ` / `անձավորություն`
  for person or hypostasis as the context requires, and
  `տնօրինություն` for the divine economy.
- Keep the leading `*` markers and source ellipses
  (`…`); do not fill lacunae by conjecture.
- Names of patristic writers are rendered in modern
  Armenian forms. Some obscure citations and theological
  formulations still need a subject-matter review.

### Textual cautions

The source has damaged or incomplete readings marked by
ellipses and occasional editorial asterisks. These have
been retained rather than silently completed. In the
opening contents line 3, the Grabar has an editorially
supplied fragment in `Մ[եզ ]`; the translation renders the
sense naturally. This machine draft has not been checked
against the Greek witnesses or a critical edition.

## Part 2 · 02.txt

The Grabar source and machine translation have 1,376 aligned
lines, including the original paragraph breaks. The part
contains the second doctrinal discourse and extensive
patristic testimony: readings and commentary from Matthew,
Luke, John, Peter, James, Jude and Paul; Cyril of Alexandria's
exposition and anathemas; and a closing excerpt from
Severianus. Its recurring argument is the confession of one
Christ, the Word incarnate, truly God and truly human.

### Translation choices and cautions

- Keep the Part 1 terminology: `Բան` for the divine Logos,
  `Միածին` for Only-Begotten, `համագոյակից` for
  consubstantial, and `տնօրինություն` for the divine economy.
- Render anathema formulas as `նզովյա՛լ լինի`; preserve the
  numbered sequence and each cited author's numbering.
- The text contains dense Christological arguments and
  quotations whose exact wording may depend on the Greek
  patristic witnesses. The machine draft has not been
  checked against a critical edition or reviewed by a
  specialist.

## Part 3 · 03.txt

The Grabar source and machine translation have 643 aligned
lines, including the paragraph breaks. This part develops
the argument for Christ's incorruptible body and true
humanity: the Virgin's incorruptibility, circumcision and
baptism, the new Adam, Christ's bodily passions and
knowledge, and the signs of the resurrection. It draws on
Irenaeus, Ephrem, Gregory the Wonderworker, Athanasius,
Epiphanius, Basil, Gregory Nazianzen, John of Jerusalem,
Cyril and Severianus.

### Translation choices and cautions

- Continue the established terminology for the Incarnation,
  the Only-Begotten, the divine Logos, and the economy.
- Keep source numbering, asterisks, headings and blank-line
  positions. Render the repeated question-and-answer
  sections in plain modern Eastern Armenian.
- Some passages, especially Gregory of Nyssa's discussion
  of animal passions and several quotations in the
  Severianus material, are textually difficult. The machine
  draft has not been checked against critical editions or
  reviewed by a specialist.

## How to do the next part

1. Start from the next Grabar file, `04.txt`, on the branch.
   It is still in Digilib paragraph form.
2. Split it in place with the sentence-splitting procedure
   in `notes/3-amaran-hator.md`: cut after each `։`, keep
   a run of stops and a closing `)` on the same line, and
   retain a blank line where a source paragraph ended.
   Count `։` that had no following space before splitting.
3. Translate in 75–150-line chunks. Keep one output line
   for each source line, all blank lines, numbering,
   asterisks and headings. Do not add quotation marks or
   square brackets.
4. Run the check in `TRANSLATION_GUIDE.md` after every
   chunk and after joining the part. Record its coverage,
   terms and uncertainties here.
5. Add the finished part to `books/SOURCES.md`,
   `books/TRANSLATIONS.tsv` as `machine`, and
   `timeline.tsv`. Keep the status `machine` until a
   person has read and corrected it.
