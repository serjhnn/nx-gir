# Translation work in nx-gir

These instructions apply when choosing or translating books. The
translation rules in `TRANSLATION_GUIDE.md` are the source of truth;
read that guide before each new work.

## Authorization and branch workflow

- The user has authorized using the GitHub connector and local Git for
  future translation batches without asking again. For each requested
  batch, use a fresh branch, commit the work, publish the branch, and
  open a pull request for review.
- Never push directly to `main` or merge a pull request without a
  separate user request. A translation stays a machine draft until a
  person reviews it.
- Start from current `origin/main`: check the worktree, switch to
  `main`, and run `git pull --ff-only origin main`. Then create a
  descriptive branch. Do not reuse the branch of another open PR.
- If `main` advances during the work, rebase onto it. Keep both sides'
  entries when source, translation-index, or timeline rows conflict.

## Choose the next work

- Read `books/LIBRARY.tsv` and `books/TRANSLATIONS.tsv`. Group
  `books/grabar/<author>/<work>/` text files by work, then sum their
  byte sizes. Sort works with no translation from smallest to largest.
- A work is not untranslated if it has any registered translation or
  is already being translated in an open PR. Check open PRs and their
  changed files before choosing, so a pending batch is not selected
  twice.
- Report the three smallest candidates and their sizes when asked for
  a ranked list. For a translation request, use the smallest eligible
  work or the number the user requested.
- Work from the Grabar in this repository. Do not copy a modern
  translation, including the 1994 Etchmiadzin Bible text.

## Prepare and translate

- Read the relevant source entry in `books/SOURCES.md`, any work notes
  in `notes/`, and the last completed part in both languages when one
  exists. Check `git log` for recent changes to the work.
- Keep one output line for each source line. For prose that has not
  been sentence-split, put each sentence on its own line, preserving
  paragraph blank lines; change only line breaks in the Grabar. Split
  after Armenian `։`, or after the source's documented sentence mark.
- Keep verse line breaks and stanza layout. Some Middle Armenian verse
  files use ASCII `:` to end a riddle; render those endings as `։` in
  the translation and record this in the notes. Do not add a full stop
  to every verse line.
- Copy locked headings exactly. Preserve numbering, section markers,
  editorial readings, and inline page references unless the guide or
  the work's existing notes say otherwise. Do not add guillemets or
  square brackets.
- Write in modern Eastern Armenian with reformed spelling: use `և`,
  never `եւ`. Translate meaning faithfully; leave no Grabar words.
  Keep a genuinely unreadable word in Armenian letters and explain it
  in the work notes.
- Treat Latin manuscript sigla in textual apparatus as identifiers,
  not prose. If the translation omits them to satisfy the no-Latin
  rule, record that choice and retain the sigla in the Grabar source.
- Translate the whole selected part, including titles and editorial
  notes. Record uncertain readings, unusual numbering, repetitions,
  and any source text that is missing or corrupt.

## Validate and record

- Run the structural check in section 6 of `TRANSLATION_GUIDE.md`
  against each source/translation pair. Require matching line counts,
  blank lines, locked lines, contents, modern spelling, and no added
  marks. Inspect the diff and read the translation beside the source;
  a green structure check does not prove the meaning is correct.
- Register each part as `machine` in `books/TRANSLATIONS.tsv`, with
  the current date and model. Add work-specific choices to `notes/`,
  update `books/SOURCES.md` with source line counts and editorial
  details when relevant, and add an English milestone to
  `timeline.tsv`.
- After a substantial addition or several parts, run
  `scripts/check-limits.py --site --record` and update
  `notes/limits.md` if its recorded state is stale.
- Do not run the general test suite or format/lint commands unless the
  user asks. Always run the translation-guide structural check.

## Publish the review branch

- Commit only the selected translation(s), their Grabar line-break
  changes, and the related records and notes. Use one translation
  commit per batch.
- If direct `git push` cannot authenticate, publish with the connected
  GitHub tools. Build the tree on the exact current main tree, create a
  commit whose parent is that main commit, then create the remote
  branch at the new commit SHA. To get the tree SHA, use
  `git show -s --format=%T <main-commit>`; do not use
  `HEAD^^{tree}`, which can select the grandparent tree.
- Before opening the PR, compare its base and head. Confirm the diff
  contains only the intended paths and one commit. If `main` moved,
  rebuild on the newer main and update the PR branch; avoid leaving an
  empty branch or creating duplicate open PRs.
- The PR description should say that the translation is machine-made,
  list the works, report the structural check, and flag important
  uncertainties for review.
