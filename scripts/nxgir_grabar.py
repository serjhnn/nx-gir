"""Grabar helpers: abbreviations of old manuscripts
and a vocabulary.

The lists are in grabar/; see the notes at the top of
each file for the sources.
"""

import functools
from pathlib import Path
from typing import NamedTuple

ROOT = Path(__file__).resolve().parent.parent
ABBREVIATIONS = ROOT / "grabar" / "abbreviations.tsv"
VOCABULARY = ROOT / "grabar" / "vocabulary.tsv"
FORMS = ROOT / "grabar" / "forms.tsv"
VOCABULARY_HY = ROOT / "grabar" / "vocabulary-hy.tsv"
# meanings written by Claude for the words the
# dictionaries above do not have
VOCABULARY_AI = ROOT / "grabar" / "vocabulary-claude.tsv"

# kind -> heading, in the order they are listed
KINDS = {
    "sacred": "Sacred names (nomina sacra)",
    "word": "Words",
    "part": "One letter for part of a word",
    "name": "Names",
    "ending": "Word endings",
}
SOURCES = {
    "A": "Abrahamyan 1959, pp. 111-114",
    "W": "Wiktionary «՟»",
    "N": "nx-gir, not in a published source",
}
# prepositions written joined to the next word. They
# are not abbreviated, so a short word may carry one:
# յա՟մ = յ + ամենայն, իվ՟ր = ի վերայ. ի and յ are one
# word: յ before a vowel, ի (printed apart) before a
# consonant. This is a grammar rule, not an entry of
# the sources.
PREFIXES = {
    "յ": "in, into, from (before a vowel)",
    "ի": "in, into, from (before a consonant)",
    "զ": "marks a definite object",
    "ց": "to, up to, until",
}
# printed as a word of its own
APART = {"ի"}
VOWELS = set("աեէըիոօ")
# the pativ mark ՟ and the stress, exclamation and
# question marks are not part of the letters, nor
# ' and ’ written for the stress mark (Լո'ւր)
MARKS = str.maketrans("", "", "՟՛՜՞'’")


class Abbr(NamedTuple):
    short: str
    full: str
    meaning: str
    kind: str
    sources: tuple
    example: str = ""

    def examples(self):
        """[(phrase, meaning)] from the example column."""
        out = []
        for ex in filter(None, self.example.split("; ")):
            text, _, meaning = ex.partition(": ")
            out.append((text, meaning))
        return out


def key(word):
    """Letters only, any case: վ՟րդ and ՎՐԴ -> վրդ."""
    return word.translate(MARKS).casefold()


# path -> ((mtime, size), (Abbr, ...)): load() reads
# each file once and again only when it changes
_LOADED = {}


def load(path=ABBREVIATIONS):
    """[Abbr] from the TSV file, in file order. The
    file is read once and again when it changes on
    disk; each call gets a list of its own."""
    st = Path(path).stat()
    stamp = (st.st_mtime_ns, st.st_size)
    hit = _LOADED.get(str(path))
    if hit is None or hit[0] != stamp:
        hit = (stamp, tuple(_parse(path)))
        _LOADED[str(path)] = hit
    return list(hit[1])


def _parse(path):
    """[Abbr] read from the TSV file at path."""
    out = []
    text = Path(path).read_text(encoding="utf-8")
    for line in text.splitlines():
        if not line.strip() or line.startswith("#"):
            continue
        short, full, meaning, kind, src, *ex = line.split(
            "\t"
        )
        out.append(
            Abbr(
                short,
                full,
                meaning,
                kind,
                tuple(src.split()),
                *ex,
            )
        )
    return out


@functools.lru_cache(maxsize=8)
def _index(rows):
    """For a table as a tuple of Abbr: ({key of the
    short form: [Abbr]} of whole words, in table
    order; [(key of the ending, Abbr)], longest
    first). Worked out once per table, so a lookup
    does not go through every row."""
    words = {}
    for a in rows:
        if a.kind != "ending":
            words.setdefault(key(a.short), []).append(a)
    endings = sorted(
        (a for a in rows if a.kind == "ending"),
        key=lambda a: -len(a.short),
    )
    ends = [(key(a.short.lstrip("-")), a) for a in endings]
    return words, ends


def expand(word, table=None):
    """[(full form, Abbr)] that a short word may stand
    for: whole words first, then endings."""
    table = load() if table is None else table
    k = key(word)
    words, endings = _index(tuple(table))
    out = [(a.full, a) for a in words.get(k, ())]
    for end, a in endings:
        if k.endswith(end) and len(k) > len(end):
            stem = word.translate(MARKS)[: -len(end)]
            out.append((stem + a.full.lstrip("-"), a))
            break  # the longest ending only
    return out


class Prefixed(NamedTuple):
    full: str
    prefix: str
    abbr: Abbr


def expand_prefix(word, table=None):
    """[Prefixed] for a short word that is a joined
    preposition and a whole-word abbreviation:
    յամ -> յամենայն (յ + ամ), իվր -> ի վերայ
    (ի + վր). Rests of one letter
    are skipped, they match too much."""
    table = load() if table is None else table
    plain = word.translate(MARKS)
    k = key(plain)
    words = _index(tuple(table))[0]
    out = []
    for pre in PREFIXES:
        rest = k[len(pre) :]
        if not k.startswith(pre) or len(rest) < 2:
            continue
        for a in words.get(rest, ()):
            first = a.full[0].casefold()
            if pre == "յ" and first not in VOWELS:
                continue
            if pre == "ի" and first in VOWELS:
                continue
            space = " " if pre in APART else ""
            full = plain[: len(pre)] + space + a.full
            out.append(Prefixed(full, pre, a))
    return out


def search(query, table=None):
    """[Abbr] whose short or full form or meaning
    contains query."""
    table = load() if table is None else table
    q = key(query)
    return [
        a
        for a in table
        if q in key(a.short)
        or q in key(a.full)
        or q in a.meaning.casefold()
    ]


def lines(table, width=80):
    """The list as text, grouped by kind; a meaning
    that does not fit width goes on its own line."""
    out = []
    for kind, heading in KINDS.items():
        rows = [a for a in table if a.kind == kind]
        if not rows:
            continue
        if out:
            out.append("")
        out.append(heading)
        w = max(len(a.short) for a in rows)
        for a in rows:
            line = f"  {a.short:<{w}}  {a.full}"
            more = f"  · {a.meaning}"
            if len(line + more) < width:
                out.append(line + more)
            else:
                out += [line, f"    {more.strip()}"]
            out += example_lines(a, "    ")
    return out


def example_lines(a, indent="  "):
    """Lines of a's examples: e.g. text: "meaning"."""
    return [
        f'{indent}e.g. {text}: "{meaning}"'
        for text, meaning in a.examples()
    ]


def sources_line():
    """Sources: A = ..., W = ..."""
    return "Sources: " + "; ".join(
        f"{k} = {v}" for k, v in SOURCES.items()
    )


def explain(word, table=None):
    """Lines saying what a short word may stand for:
    readings, then joined prepositions; [] if none.
    For the meaning of a word see define()."""
    table = load() if table is None else table
    out = []
    for full, a in expand(word, table):
        out.append(f"{word} → {full}")
        out.append(f"  {a.meaning}")
        out += example_lines(a, "  ")
        if "N" in a.sources:
            out.append("  not in a published source yet")
    if out:
        return out
    for full, pre, a in expand_prefix(word, table):
        out.append(f"{word} → {full}")
        out.append(f"  {pre}- {PREFIXES[pre]}")
        out.append(f"  + {a.short} = {a.full}")
        out.append(f"    {a.meaning}")
    return out


# the article joined to the end of a word: a grammar
# rule, like PREFIXES
ARTICLES = {
    "ս": "the article: this (by me)",
    "դ": "the article: that (by you)",
    "ն": "the article: the, that",
}


class Word(NamedTuple):
    word: str
    pos: str
    meanings: tuple
    entry: str = ""  # the Armenian Wiktionary title


def tsv(path):
    """Rows of a TSV file, without comments."""
    text = Path(path).read_text(encoding="utf-8")
    for line in text.splitlines():
        if line.strip() and not line.startswith("#"):
            yield line.split("\t")


@functools.cache
def vocabulary(words=VOCABULARY, forms=FORMS):
    """({key: [Word]}, {form key: [headword]})."""
    heads, inflected = {}, {}
    for word, pos, meanings in tsv(words):
        w = Word(word, pos, tuple(meanings.split(" | ")))
        heads.setdefault(key(word), []).append(w)
    for form, word in tsv(forms):
        inflected.setdefault(key(form), []).append(word)
    return heads, inflected


@functools.cache
def vocabulary_hy(words=VOCABULARY_HY, forms=FORMS):
    """Like vocabulary(), with the Armenian meanings.
    The forms are the same: a Grabar headword has its
    Armenian entry under the same spelling."""
    heads = {}
    for word, entry, pos, meanings in tsv(words):
        ms = tuple(meanings.split(" | "))
        w = Word(word, pos, ms, entry)
        heads.setdefault(key(word), []).append(w)
    return heads, vocabulary(VOCABULARY, forms)[1]


SOURCE = {
    "en": "Source: Wiktionary (CC BY-SA)",
    "hy": "Source: Armenian Wiktionary (CC BY-SA)",
}
SOURCE_AI = (
    "Source: Claude (AI), not a dictionary; may be wrong"
)
# parts of speech of vocabulary-claude.tsv in Armenian
POS_HY = {
    "noun": "գոյական",
    "verb": "բայ",
    "adj": "ածական",
    "adv": "մակբայ",
    "pron": "դերանուն",
    "num": "թվական",
    "conj": "շաղկապ",
    "prep": "կապ",
    "part": "մասնիկ",
    "intj": "ձայնարկություն",
    "name": "հատուկ անուն",
}


@functools.cache
def vocabulary_ai(
    lang="en", words=VOCABULARY_AI, forms=FORMS
):
    """Like vocabulary(), from the meanings Claude
    wrote (in English, or with lang "hy" in
    Armenian). Each line gives the meaning of one
    form (յարութեան: of the resurrection), so it is
    found by the form, shown under its headword. A
    headword's own line (form = headword) also
    serves its forms in forms.tsv (հազարաց: հազար)."""
    heads = {}
    if not Path(words).exists():
        return heads, {}
    for form, head, pos, en, hy in tsv(words):
        hy_ = lang == "hy"
        ms = tuple((hy if hy_ else en).split(" | "))
        if hy_:
            pos = POS_HY.get(pos, pos)
        w = Word(head, pos, ms)
        heads.setdefault(key(form), []).append(w)
    return heads, vocabulary(VOCABULARY, forms)[1]


def head_line(w):
    """'լուսին · noun'; with the modern spelling of an
    Armenian entry: 'թագաւոր (թագավոր) · գոյական'."""
    name = w.word
    if w.entry and key(w.entry) != key(w.word):
        name += f" ({w.entry})"
    return f"{name} · {w.pos}" if w.pos else name


def readings(k):
    """Ways to read the letters k: (rest, notes) with
    a joined preposition or article taken off; as is
    first."""
    out = [(k, ())]
    ends = [(k, ())]
    if len(k) > 2 and k[-1] in ARTICLES:
        a = k[-1]
        ends.append((k[:-1], (f"-{a} {ARTICLES[a]}",)))
        out.append(ends[-1])
    for pre in PREFIXES:
        if pre in APART:
            continue
        for rest, notes in ends:
            if rest.startswith(pre) and len(rest) > 2:
                note = f"{pre}- {PREFIXES[pre]}"
                out.append((rest[1:], (note, *notes)))
    return out


def lookup(word, vocab=None):
    """[(Word, notes)] for word: the headword, the
    headword of an inflected form, then the same with
    a joined preposition or article taken off."""
    heads, inflected = vocab or vocabulary()
    for k, notes in readings(key(word)):
        found = list(heads.get(k, []))
        # a form glossed on its own line is not
        # glossed again by its headword's line
        seen = {w.word for w in found}
        for head in inflected.get(k, []):
            for w in heads.get(key(head), []):
                if w not in found and w.word not in seen:
                    found.append(w)
        if found:
            return [(w, notes) for w in found]
    return []


def define(word, vocab=None, lang="en"):
    """Lines saying what word means, in English or
    (lang "hy") Armenian; [] if it is not in the
    vocabulary."""
    source = SOURCE[lang]
    if vocab is None:
        hy = lang == "hy"
        vocab = vocabulary_hy() if hy else vocabulary()
        found = lookup(word, vocab)
        if not found:
            # what the dictionaries lack, from Claude
            found = lookup(word, vocabulary_ai(lang))
            source = SOURCE_AI
    else:
        found = lookup(word, vocab)
    if not found:
        return []
    out = []
    for w, _ in found:
        out.append(head_line(w))
        out += [f"  {m}" for m in w.meanings]
    notes = found[0][1]
    if notes:
        out.append(f"{word}:")
        out += [f"  {n}" for n in notes]
    out.append(source)
    return out
