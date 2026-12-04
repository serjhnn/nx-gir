# The terminal version

nx-gir also runs in the terminal, with its own
bookshelf and reader. The main version is the web one
(see the [README](../README.md)). Both share the books
you have open, your bookmarks and your notes.

It needs Python 3.10+, Linux or Termux, and a terminal
font that has Armenian letters (DejaVu Sans Mono, for
example).

## Commands

```sh
# open the interactive nxgir shell ('help' lists the
# commands, Tab completes them, 'exit' quits)
./nxgir

# or run a single command directly, e.g. browse the
# books in books/ and data/ by folder (Enter opens,
# h goes up, / searches, q quits)
./nxgir bookshelf

# print the book list instead of browsing it
./nxgir bookshelf --plain

# print the logo: hy (default), hy-upright, hy-block, en
./nxgir banner en

# Grabar helpers: list the abbreviations of old
# manuscripts, or expand one (վրդ, ՎՐԴ and վ՟րդ all work);
# a joined յ-, ի-, զ- or ց- is split off: յա՟մ →
# յամենայն, իվ՟ր → ի վերայ
./nxgir grabar abbr
./nxgir grabar abbr վ՟րդ
./nxgir grabar abbr յա՟մ
./nxgir grabar abbr իվ՟ր

# what a word means, from the Old Armenian entries of
# Wiktionary; inflected forms, a joined զ-, յ-, ց- and
# the articles -ս, -դ, -ն work: լուսնի → լուսին
./nxgir grabar word զլուսինն

# the same in Armenian, from the Armenian Wiktionary
# (modern Armenian entries, matched to the Grabar
# spelling): թագաւոր (թագավոր) · գոյական
./nxgir grabar word --hy թագաւորի

# print the notes written in the reader (all books, or
# those whose path has the text given)
./nxgir notes
./nxgir notes matthew

# read in a web browser on this computer, at
# http://localhost:8088/
./nxgir web
./nxgir web --port 8000
```

## Books

The bookshelf shows the texts in three folders:

- `books/`: the library, in Grabar (`grabar/`) and
  modern Armenian (`ashkharhabar/`); see
  `books/SOURCES.md`.
- `data/`: short test texts; see `data/SOURCES.md`.
- `interpretations/`: our own texts on the books, in
  Russian (`ru/`), English (`en/`) and Armenian
  (`hy/`); see
  `interpretations/README.md`. In `.md` files the
  reader hides the Markdown marks (`#`, `>`, `*`,
  links).

The bookshelf shows them as folders (`grabar/`,
`interpretations/`, `test/`, …), with the number of
books in each:

| Key | Action |
|-----|--------|
| `j` `k` / `↓` `↑`, `g` `G`, `PgUp` `PgDn` | move |
| `Enter` / `l` / `→` | open the folder or book |
| `h` / `←` / `Backspace`, or `..` | up one folder |
| `/` then `n` `N` | find a book by name in any folder |
| `T`, `d` | theme, dim (as in the reader) |
| `q` | quit |

Going up puts the cursor back on the folder you came
from, and the bookshelf reopens in the folder you were
last in. `./nxgir bookshelf --plain` prints every book
with its full path.

More books of the 1895 Bible can be added with
`scripts/fetch-bible.py` (see its help and
`books/SOURCES.md` for the commands used).

## Reader keys

<p align="center">
  <img src="screen-list.png" width="340"
       alt="The bookshelf in the sepia theme">
  <img src="screen-reader.png" width="340"
       alt="The reader on a phone-size screen, with the
            references panel for the word էր open below">
</p>

Pressing Enter on a book in the bookshelf opens it in
the reader.
The text wraps to the screen and re-wraps when the
window size changes. Lines are centered, in a column at
most 70 characters wide in the middle of the screen, with
an empty margin of 10% of the width on the left and right
(`z` changes it).
Lines are double-spaced (an empty row between them),
since a terminal can't change its own line height. One
word is under the cursor.

| Key | Action |
|-----|--------|
| `w` `b` / `l` `h` / `→` `←` | next / previous word |
| `j` `k` / `↓` `↑` | word on the next / previous line |
| `0` `$` | first / last word on the line |
| `g` `G` | first / last word of the book |
| `space` / `Ctrl-f` `Ctrl-b` / `PgDn` `PgUp` | page down / up |
| `/` then `n` `N` | find a word, next / previous match |
| `s` | references: every place the word appears |
| `a` | abbreviation: what the word may stand for (as `nxgir grabar abbr`); if it is none, what the word means (as `nxgir grabar word`) |
| `A` | the same, with the meaning in Armenian (as `nxgir grabar word --hy`); if there is no Armenian one, the English one. In the panel, `a` and `A` switch between English and Armenian |
| `p` | panel place: auto, always below, always beside |
| `c` | lines centered (default) or left-aligned |
| `L` | line spacing: double (default) → triple → single |
| `z` | margins: normal 10% (default) → wide 15% → widest 20% → narrow 5% → none; the 70-character column narrows or widens with them |
| `T` | choose a theme (`j`/`k` try it on the page, `Enter` keep, `q` cancel) |
| `d` | dim the text: normal → dim → dimmer (also in the bookshelf) |
| `m` | bookmark the word (again to remove); `*` in the top line marks it |
| `M` | list bookmarks (`j`/`k` preview, `Enter` go, `x` delete, `q` close) |
| `O` | add a note to the sentence under the cursor (the sentence is underlined; `Enter` saves, `Esc` cancels); `•` in the margin and the top line marks a sentence with notes |
| `o` | list the notes of the book (`j`/`k` preview, `Enter` go, `e` edit, `x` delete after a `y`/`n` question, `q` close) |
| `q` | back to the list |

A sentence ends at `։` (not at the middle stop `.`)
or at an empty line, so a heading is a sentence of its
own, and a sentence may run over several lines. A note
keeps the place of its sentence and its first words;
if the book file is changed later, the note finds its
sentence again by those words.

In the references panel, `j`/`k` move through the places
(the text follows), `Enter` goes there, and `q` returns
to where you were. The panel opens beside the text on
wide screens (90+ columns) and below it on narrow ones,
and moves when the window is resized or the phone is
rotated. Matching ignores case and the marks
`՛ ՜ ՞`, and treats `և` and `եւ` as the same.

<p align="center">
  <img src="screen-wide.png"
       alt="The reader on a wide screen, with the
            references panel beside the text">
</p>

The reader remembers where you stopped in each book and
opens it there next time; the bookshelf shows how far
you've read (`37%`). Bookmarks, notes, the theme, the dim level,
centering, line spacing, margins and the panel place
are remembered too. All of
it is kept in `~/.local/state/nxgir/state.json` on your
device (not in the repo); set `NXGIR_STATE` to use
another file. If the file is damaged, nxgir starts fresh
and keeps the old one as `state.bad`.

Themes:

| Theme | Look |
|-------|------|
| sepia (default) | old book: cream paper, brown ink, red headings |
| night | dark page for the evening |
| gold | gold on deep red, like the logo |
| paper | black ink on white |
| tuff | pink Armenian tuff stone |
| ink | pale letters on deep blue |
| plain | the terminal's own colors |

<p align="center">
  <img src="screen-themes.png"
       alt="The reader in the sepia, night, gold, paper,
            tuff and ink themes, with the theme list open">
</p>

The colored themes need a 256-color terminal, which
Termux and most terminals are; otherwise plain is used.
In the bookshelf, `T` steps to the next theme. To start
in another theme, set `NXGIR_THEME`, e.g.
`NXGIR_THEME=night ./nxgir`.

The font is chosen by the terminal, not by nx-gir. In
Termux, use the Termux:Styling add-on (long-press →
More → Style → Choose font) or copy a monospace `.ttf`
to `~/.termux/font.ttf` and run `termux-reload-settings`.
Pick a font that has Armenian letters, such as DejaVu
Sans Mono.

