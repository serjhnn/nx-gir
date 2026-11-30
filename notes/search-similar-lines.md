# Search: similar lines, slips and phrases

Material for a blog post (written 2026-11-30, the day it
was built; the commits are in `git log` under "Search:").
The plan and the technical details are in `search.md`
(step 4); this is the story, the examples, the numbers
and how to test it.

## What it was, what it is

**Before.** Search found the lines that have *all* the
words typed, each in any spelling and any form (թագավոր
finds թագաւոր, թագաւորի ...), listed by author. One wrong
word, and nothing was found. A very common word (եւ, ի)
could not be searched alone.

**Now**, with two words or more:

1. **Similar lines.** The lines nearest to the words are
   listed, the best first. Lines with every word close
   together and in the order typed come first, then those
   with all but one word (marked `3/4 words`). It works for
   a whole line too: 10 words with one of them wrong still
   finds the line.
2. **Slips are corrected.** A word that no line has (or only
   a line or two, a slip in a book) is also searched as the
   spellings one letter away: պատրազմ finds պատերազմ. A chip
   shows what was read instead.
3. **Phrases.** Words in quotes: the lines that have them
   next to each other, in that order: "արքային Հայոց".
4. **All words** is still there (a switch under the
   filters): only the lines that have every word, by author.
5. **Search deeper.** Only the best 200 lines are read and
   ranked; a button reads up to 800 when more lines match.
6. A word found nowhere is named ("Not found: ..."), and a
   word typed twice in two spellings is one word.

All of it is in Armenian, English and Russian, on `nxgir
web` and on the Pages site (the same code, no server).

## How it works, in plain words

- The index already knows, for each word (in a folded
  spelling), the lines it is in. Nothing new is stored for
  similar lines or phrases.
- **Choosing lines.** For each word its lines are fetched;
  a line is a candidate if it has enough of the words: one
  of two, all but one of three or four, three in five of a
  longer line (up to 16 words).
- **Ranking.** The text of the best 200 candidates is read
  (100-line files, as the results do) and each line is given
  a score: the share of the words' weight it has (a rare
  word counts more than a common one), less when the words
  are far apart, a little more when they stand in the order
  typed. So "all in a row, in order" is the best, "two of
  three, close together" can beat "all three, 60 words
  apart".
- **Common words count too.** A word like եւ has no lines in
  the index (too common), so it cannot pick lines, but it is
  looked for in the text of the candidates: "եւ արքայ" prefers
  the lines that have those two in a row.
- **Slips.** A key one edit away (a letter changed, left
  out, added, two swapped) leaves the first two letters or
  the last two whole. The keys of the library are stored in
  small files by their first two letters and by their last
  two (128 files, 14 MB on the site); a word with a slip
  fetches two of them and keeps the keys one edit away.
  Nothing big stays in the browser's memory.
- **Phrases** use the words as written (no word forms): the
  lines that have all the words, then the order is checked
  in the text.

## Examples for the post

No sacred words (CLAUDE.md): these are safe. **Look at the
snippets of a screenshot too**: a result line may quote one
(check before publishing).

| Typed | What happens |
|---|---|
| `արքայ Հայոց պատերազմ` | The lines with the three close together come first; "Հայոց արքայ" (two of three) after |
| `արքայ Հայոց պատերազմ Վասակ` | The line with all four first, then lines with three, tagged `3/4 words` |
| `արքայ Հայոց պատրազմ` | պատրազմ is a slip: the chip `պատրազմ → պատերազմ`, and the same lines |
| `"արքային Հայոց"` | Only the lines with the two words in a row (53 in Grabar), by author |
| `Զայնու ժամանակաւ ապստամբեցաւ յարքայէն Հայոց մի ի ծառայից մեծ իշխանն գայլ` | 11 words, one changed, one added: the original line is first, `7/9 words` |
| `եւ պատարագ ի` | Common words in the pattern; the best 200 of 1 260 lines are read, and "Search deeper" reads 800 |

Screenshots were made with Playwright (Chromium, 430 px
wide, 2x) of `nxgir web`, at
`/hy/search?q=...` (`m=all` is All words, `deep=1` is
deeper); the pages are the real ones, nothing drawn.

## The numbers

An evaluation on real lines (`notes/search-eval/`): 120
random Grabar lines of 12 words or more, each asked eight
ways, 960 queries, on the whole library (2026-11-30, after
all the changes):

| Query | Target line first | In the top 5 | In the top 20 |
|---|---|---|---|
| 3 words in a row | 74 / 120 | 91 | 92 |
| 6 words in a row | 113 / 120 | 119 | 120 |
| 10 words, 1 replaced by a random word | 118 / 120 | 120 | 120 |
| 6 words, 1 with a typo | 113 / 120 | 119 | 120 |
| 5 words, shuffled | 107 / 120 | 117 | 118 |
| 8 words, 2 deleted | 115 / 120 | 118 | 118 |

- **Phrases and All words** were compared with a plain scan
  of the text files: 104 of 104 (all words) and 104 of 105
  (phrase) exactly the same lines, nothing missing or extra;
  the one that differs is a phrase of three very common
  words (see below). About 15 of each kind were left out of
  the comparison (cut lists, words one edit away).
- **What the tests found on the way**, a good story for the
  post: the first version dropped the very common words from
  the ranking (3 words in a row: 55 of 120 first); counting
  them lifted it to 71, and a second bug (the order of a
  line was checked with those words in the wrong place)
  to 74. The end-to-end tests found that bug; the long
  line with a wrong word failed at first too (above 4 words
  the search was still strict, so one wrong word gave
  nothing), now fixed.
- A search takes about 0.1 to 0.4 s on `nxgir web`, 0.9 s
  for a deeper one (the site was not timed).

### What it cannot do (be honest in the post)

- A query of only very common words ("Աստուծոյ զի որ",
  "եւ ի որ") has no lines in the index: "too common, add a
  word". Not fixable without a much bigger index.
- When many lines match equally well (3 words, two of them
  very common), only the best 200 *by the weight of their
  words* are read, so the line you mean can be outside:
  32 of the 960 queries missed. "Search deeper" (800) brings
  14 of those 32 into the top 20; the rest are the common
  words problem. The page says "the best 200 of N lines".
- Only one edit away is corrected, and only for words of
  four letters or more; a word that is itself in another
  line (a real different word) is not "corrected".
- The ranking is by words and distance, not meaning:
  "similar" means the same words near each other, not the
  same idea.

## How to test it

**Every time (fast, no browser)**

    ruff format scripts/ tests/
    ruff check scripts/ tests/
    python3 -m pytest tests/test_search.py

`tests/test_search.py` runs the real `app.js` functions in
Node (`find_lines()` starts the server of `nxgir web` on a
small library and calls `findLines()`), so Node is needed
(the tests are skipped without it). They check: the
ranking order (adjacent and in order, reversed, far apart,
two of three), a slip in a word, a word found nowhere, a
common word counted in the ranking in the order typed,
a ten-word line with a wrong word, the first 16 words, a
phrase (with `"..."`, `«...»` and `„...“`), All words, that
one word typed in two spellings is one word, and "deeper"
(with small limits, to try it on a small library); also
`near1()` (one edit), `needOf()`, `lineScore()`,
`hasPhrase()`, the fuzzy shards and the API.

**The evaluation on the real library (about 15 minutes)**

    cd nx-gir && python3 scripts/nxgir-cli.py web --port 8099 &
    # wait until /api/search-parts answers (the index is
    # built in a thread, about 10 s)
    mkdir /tmp/ev && cd /tmp/ev
    curl -s localhost:8099/api/search-parts > parts.json
    python3 /path/to/nx-gir/notes/search-eval/gen.py \
        /path/to/nx-gir          # a seed may follow
    NODE_PATH=$(npm root -g) BASE=http://localhost:8099 \
        node /path/to/nx-gir/notes/search-eval/run.js
    python3 /path/to/nx-gir/notes/search-eval/analyse.py

It needs Playwright for Node and Chromium. Change the seed
for other lines. A change of ranking should not lower the
"first" and "top 20" columns above; look at a bad case by
eye (analyse.py lists them), as the rules for `ocr/` say.
`README.md` of the folder is this section.

**By hand**

Open `/hy/search?q=` with the examples above (and with the
All words switch, the quotes and `&deep=1`) and look: the
best line first, the `3/4 words` tags, the chip for a slip,
the "Not found" line, the button when the list is cut.

## What was not measured

- The Pages site: how long a deeper search or a long line
  takes there (each form of a word is a file; over 6 words
  forms are not looked up, to keep it small).
- The browser's memory for a search (use
  `scripts/measure-memory.js` when you want it).
- Searches in Russian or English letters (the words must be
  Armenian to find anything).

## Size

The site grew by 13.4 MB (298.5 to 311.9 MB, 30% of the
1 GB), almost all of it the fuzzy shards; the build takes
65 s. See `limits.md` (2026-11-30).
