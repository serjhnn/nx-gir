# Limits: how far nx-gir can grow

How much more the library can hold before storage or
speed becomes a problem, measured so it can be
compared later. Run

    scripts/check-limits.py --site --record

after a big addition (a new book, a few translated
parts): it prints each number against its limit and
adds a line to `notes/limits.tsv`, the history. The
quick form without `--site` takes seconds; `--site`
builds the Pages site in a temporary folder (about a
quarter of a minute today).

The same numbers are on the **Statistics** page of
the web reader (`/stats`, linked under the shelf
and from the Timeline). On the Pages site they are
measured at every publish, with the site's real size
and build time; the git history is the last size in
`limits.tsv` (GitHub Actions copies only the last
commit, and an estimate is enough). In `nxgir web`
the git size is measured, and the site's size and
build time are the last ones in `limits.tsv`. So
record after big additions to keep them fresh.

## State on 2026-12-28 (commit db882aae)

With Voskeporik (`grigor-tatevatsi/4-oskeporik`, five
parts, 0.8 MB, read from the 1746 scan) merged beside
the English Amaran hator: 404 book files, 69.7 MB of
text.

| What | Now | Limit | Used |
|---|---|---|---|
| Pages site | 385.1 MB | 1 GB | 38% |
| Git history | 111.5 MB | 1 GB | 11% |
| Largest file | 12.0 MB (`sources/lastivertsi-1963/lastivertsi-grabar-1963.pdf`) | 50 MB | 24% |
| Largest book part | 359.6 KB (Knik havatoy 02, Grabar) | 1 MB | 35% |
| Site build | 119 s | 10 min | 20% |
| Translated (modern Armenian) | 133 of 241 parts, 53% of the words | — | — |

The site is still the closest limit; the new book
adds about 4 MB to it and 5 untranslated parts.

## State on 2026-12-28, earlier (commit 09e880c5)

After the whole Amaran hator in English (24 parts,
`books/english/`, 3.0 MB): 399 book files,
68.9 MB of text.

| What | Now | Limit | Used |
|---|---|---|---|
| Pages site | 381.2 MB | 1 GB | 37% |
| Git history | 110.4 MB | 1 GB | 11% |
| Largest file | 12.0 MB (`sources/lastivertsi-1963/lastivertsi-grabar-1963.pdf`) | 50 MB | 24% |
| Largest book part | 359.6 KB (Knik havatoy 02, Grabar) | 1 MB | 35% |
| Site build | 91 s | 10 min | 15% |
| Translated (modern Armenian) | 133 of 236 parts, 54% of the words | — | — |

The site is still the closest limit; the English
parts and the parts since added about 9 MB to it.

## State on 2026-12-27 (commit cf555687)

After the first English translation (Amaran hator,
part 1, `books/english/`, 0.2 MB) and the modern
Armenian translations since 2026-12-23: 376 book
files, 66.2 MB of text.

| What | Now | Limit | Used |
|---|---|---|---|
| Pages site | 371.8 MB | 1 GB | 36% |
| Git history | 112.5 MB | 1 GB | 11% |
| Largest file | 12.0 MB (`sources/lastivertsi-1963/lastivertsi-grabar-1963.pdf`) | 50 MB | 24% |
| Largest book part | 359.6 KB (Knik havatoy 02, Grabar) | 1 MB | 35% |
| Site build | 83 s | 10 min | 14% |
| Translated (modern Armenian) | 133 of 236 parts, 54% of the words | — | — |

The site is still the closest limit. An English part
adds its book page and its read page, as a modern
Armenian one does; English is not in the search
index yet.

## State on 2026-11-15 (commit 2119dba)

As on 2026-11-14, plus Eznik Koghbatsi (Eghts
aghandots, two parts), Agathangelos (Patmutiun
Hayots, four parts, 0.8 MB) and the first part of
Narekatsi's Matean in translation; 133 book files.

| What | Now | Limit | Used |
|---|---|---|---|
| Book text (`books/`) | 22.6 MB, 133 files | — | — |
| Grabar / translation | 17.1 MB / 5.5 MB | — | — |
| Pages site | 103.7 MB | 1 GB | 10% |
| Git history | 26.9 MB | 1 GB | 3% |
| Largest file | 6.0 MB (`grabar/vocabulary-hy.tsv`) | 50 MB | 12% |
| Largest book part | 310 KB (Girk harcmanc 01, translation) | 1 MB | 30% |
| Site build | 29 s | 10 min | 5% |
| Browser tab, largest part | 297 MB (phone, measured 2026-11-11) | about 1 GB | 30% |

Later on 2026-11-15 (commit b92dc68, after the Digilib
batch and the translations of Narekatsi, Agathangelos,
Yeghishe and Smbat Sparapet): 209 book files, 37.9 MB
of text; the Pages site 156.3 MB (15%); git 33.0 MB
(3%); the build 43 s (7%). The largest file and the
largest part are the same as above (30% at most).

Later still (after Smbat Sparapet's Taregirk, 224 KB
in two parts, typed from a scan): 211 book files,
38.2 MB of text; the site 157.0 MB (15%); git 16.1 MB
(2%, a fresh clone packs smaller); the build 37 s
(6%). The largest file and part are unchanged.

On 2026-11-16 (after the translation of the
Taregirk, two parts, 0.2 MB): 213 book files, 38.4 MB
of text; the site 157.6 MB (15%); git 22.2 MB (2%);
the build 42 s (7%). The largest file and part are
unchanged (30% at most).

On 2026-11-20 (after the translation of the Digilib
Taregirk of Smbat Sparapet, two parts, 0.5 MB): 251 book
files, 44.9 MB of text; the site 180.6 MB (18%); git
54.0 MB (5%); the build 46 s (8%). The closest limit is
the largest book part, 359 KB (35%, Komitas Aghtsetsi,
Knik havatoy 02); the new parts are far from it.

On 2026-11-21 (after search across the library,
notes/search.md, the books of Davit Anyaght, Giwt and
Mambre, and the eight early works of the second
Digilib batch): 267 book files, 47.1 MB of text; the
site 260.1 MB (25%), of which the search index
(`data/search/`) is about 26 MB and the lines it
shows (`data/lines/`) about 51 MB; git 42.9 MB (4%);
the build 68 s (11%), about 15 s of it for search. The closest
limit is still the largest part (35%).

On 2026-11-24 (after the second part of Narekatsi's
Matean in translation, 3,933 lines, 0.3 MB): 281 book
files, 52.1 MB of text; the site 275.0 MB (27%); git
63.8 MB (6%); the build 57 s (9%). The closest limit
is still the largest part (35%).

On 2026-11-30 (commit 79a6982, after similar-lines
search with slip tolerance): 281 book files, 52.1 MB of
text; the site 311.9 MB (30%), 13.4 MB more than on
2026-11-29, almost all of it the fuzzy shards
(`data/search/fuzzy/`: 128 files, about 14 MB, the
largest 515 KB; a search with a slip fetches two); the
build 65 s (11%). Git 111.9 MB (11%). The closest limit
is still the largest part (35%).

On 2026-12-01 (commit d15c59f, after the translations of
Eznik's Eghts aghandots, David the Invincible's four
commentaries and Grigor Magistros' letters, and the
Grabar of those parts cut into lines): 289 book files
(8 more), 53.9 MB of text (1.7 MB more); the site 320.7
MB (30%), 8.8 MB more; the build 75 s (12%). Git 117.0
MB (11%). The closest limit is still the largest part
(35%, Komitas Aghtsetsi's Knik havatoy 02).

On 2026-12-01, measured on working tree c7059cb after
the latest main-branch additions and the Sargis Pitsak
translation: 292 book files, 54.1 MB of text; the site
321.9 MB (31%); git 86.0 MB (8%); the build 65 s
(11%). The largest part is unchanged (35%).

On 2026-12-02 (commit d4034fb, after the translations
of Narekatsi's Gandzer ev Tagher and the other parts
merged on 2026-12-01 and 12-02): 310 book files (18
more), 52.2 MB of text; the site 310.3 MB (30%); git
94.9 MB (9%); the build 73 s (12%). 69 of the 235
Grabar parts (the Bible left out) are translated, 23%
of the words. The largest part is unchanged (35%).
Later that day (commit db1a087, after Matthew of
Edessa's Patmutiun: its Grabar cut into sentence lines
and its four parts translated): 314 book files, 53.1 MB
of text; the site 313.9 MB (31%); git 95.9 MB (9%); the
build 67 s (11%). 73 of 235 parts translated, 25% of the
words.
Then (working tree on aa14084, after the Syriac
Chronicle of Edessa and its translation, and the
Syriac font, 17 KB): 316 book files, 53.1 MB of text;
the site 314.5 MB (31%); git 96.0 MB (9%); the build
78 s (13%). 74 of 236 parts translated, 25% of the
words. The largest part is unchanged (35%).
On 2026-12-06 (on 7b13d8b, with the third and last
part of Narekatsi's Matean in translation): 322 book
files, 54.5 MB of text; the site 321.3 MB (31%); git
107.1 MB (10%); the build 74 s (12%). 80 of 236 parts
translated, 28% of the words. The largest part is
Knik havatoy 02 (360 KB, 35%).
On 2026-12-16 (on 1ab1cece, with Tovma Metsopetsi's
History in translation): 335 book files, 57.8 MB of
text; the site 334.9 MB (33%); git 91.1 MB (9%); the
build 94 s (16%). 93 of 236 parts translated, 35% of
the words. The largest part is unchanged (35%).

Since 2026-12-02 `limits.tsv` also records the
translation: `tr_parts` and `tr_words`, the parts and
words of `books/grabar/` with a translation at the same
path in `books/ashkharhabar/`, and `grabar_words`, all
its words (the Bible left out in both, as on the
Statistics page's meter). `check-limits.py` prints them
as the `words` row, and the History table on the
Statistics page shows the words and their share. The
older rows were filled in from each row's commit, counted
the same way; 2026-11-13 (`3859010`, no longer in the
history) stays empty. The share falls when Grabar books
come in faster than translations (from 32% on 11-14 to
17% on 11-19, while the Grabar text doubled), and
rises again with the translations of 12-01 and 12-02
(23%).

Since 29dc9cf (2026-11-14): the site fell from 116 MB
to 104 MB because the zip of the site is no longer
built (it was 18 MB; `build-site.py --zip` makes it),
and the build from 44 s to 29 s. The text grew by 1.5 MB
(Eznik, Agathangelos, the Narekatsi translation),
the site by about 4 MB, git by 1.1 MB. `limits.tsv` has
one line for each date: a second record on the same day
replaces the first (what it did not measure stays), so
the Statistics page shows one row a day.

Before that, since 3859010: the measured site grew by about 15 MB
because the zip of the site (`nxgir-site.zip`, 18 MB)
was published with it, and making it is most of the
build's rise from 23 s to 44 s. `offline.json` lists the
75 MB that "Save for offline" kept in a browser (on
the device, not on Pages; saving is switched off now).
The git history grew by 1.4 MB: the Narekatsi part,
the app icons and the new code.

Before that, since 6591ae2: the 19 Anania Shirakatsi works (0.5 MB
Grabar, with seven short ones cut into sentence
lines) and their seven translations added about 3.4 MB
to the site and 1.2 MB to git; the build took 23 s
(steady). The largest part is still Girk harcmanc.
Sizes are in MB of 2^20 bytes, as
`check-limits.py` shows them.

The site is 25 MB of books (about 1.6 times their
text) and 33 MB of word lookups (512 files, at most
140 KB each). The word lookups grow with the number
of different words, so more slowly than the text:
new books mostly repeat words already there.
Since 52c1df8 another 16 MB are the books as plain
HTML pages for search engines (`read/`, about the
size of their text), with `sitemap.xml`.

## The limits

- **Pages site, 1 GB** (GitHub's limit for a
  published site). The first hard limit. At today's
  ratios it is reached at roughly 400–600 MB of book
  text: 25–35 times the library now.
- **Repository, under 1 GB** (GitHub's advice;
  5 GB is the strong limit). Text compresses well in
  git, so this comes after the site.
- **One file, 50 MB** (GitHub warns; 100 MB is
  refused). Only the dictionaries in `grabar/` are
  big; book parts are far below.
- **One book part, 1 MB** (our own limit). Both
  readers load one whole file; on a phone in Termux a
  part should stay small. The number of books does not
  matter for the readers, only the size of each part.
  Keep cutting big books into parts, as
  `fetch-digilib.py` does.
- **Browser memory, about 1 GB a tab** (our own
  limit, for a phone of 3 GB). The web reader
  builds a whole part at once, every word an
  element, so a tab takes about 0.5 MB per KB of
  text it shows (both versions side by side
  counted), on top of 65 MB for the page. On
  2026-11-11 the largest part took 297 MB on a
  phone screen (Datastanagirk A 01 beside its
  translation, 570 KB together), Grabar alone
  about 210 MB, and the JavaScript heap at most
  46 MB; reading all 93 parts in one tab leaks
  nothing. A 1 MB part beside a 1 MB translation
  would be near 1 GB: that is why parts stay
  under 1 MB. How it was measured, why it takes
  that much and how to make it smaller are in
  `notes/browser-memory.md`. Measured only when
  asked, not with every new book: then with
  `scripts/measure-memory.js`, and update both
  notes.
- **Site build, 10 minutes** (our own limit).
  GitHub Actions allows hours, but a slow build slows
  every publish. On 2026-11-07 more than half of
  the build was `nxgir_grabar.load()` reading
  `grabar/abbreviations.tsv` again for every
  different word (about 207,000 times); now it is
  read once and indexed (65 s down to about 15 s,
  the same site). The rest grows with the books.

The translations take far longer than the space runs
out: a translated part adds about 250 KB.

## To do

- [x] Read `abbreviations.tsv` once per run
  (cache `nxgir_grabar.load()`, index the table):
  done 2026-11-07, the site build from 65 s to
  about 15 s.
- [x] Run `check-limits.py --site --record` after
  each new book or every few translated parts, and
  compare with the line above (last run 2026-12-02).
- [ ] When the site passes 50% (500 MB): look at
  the word lookups first (only the words of the
  books, fewer or smaller buckets), then at the book
  JSON (it repeats every word and space).
- [ ] When a book part passes 1 MB: cut it in two.
- [ ] When the repository passes 500 MB: think about
  keeping the large source copies (`sources/`, page
  scans) out of git.
