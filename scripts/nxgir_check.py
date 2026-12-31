"""The check of a translation against its Grabar
(TRANSLATION_GUIDE.md): the shape of its lines, the
locked lines, the marks, and what its language may
not have. A translation not yet finished is
compared with the first lines of the Grabar.
scripts/check-translation.py runs it; tested in
tests/test_check.py.
"""

import re

from nxgir_reader import NUMBER_RE, arm_marks, contents

# a line copied as it is: a section mark ([Ա]) or a
# group of chapters (ԳԼՈՒԽ Ա-Ե), as in
# benchmark/score.py; and a chapter's mark in
# capitals, (ԳԼՈՒԽ Ի), which the Contents does not
# read (Ամառան հատոր, part 3, line 1327); and a
# section's number alone on its line (Ա., Թովմա
# Մեծոփեցի), which the Contents reads in letters
LOCKED_RE = re.compile(
    r"^(?:\[.*\]|ԳԼՈՒԽ.*|\(ԳԼՈՒԽ [^)]*\)"
    r"|[Ա-Ֆ]{1,4}\.?)$"
)
# a letter alone on its line, and its Latin form
LETTER_RE = re.compile(r"^[Ա-Ֆ]{1,2}$")
LATIN_LETTER_RE = re.compile(r"^[A-Z][a-z']{0,2}$")
# the end of a sentence in English: . ? ! (or : before
# a quotation on the next line) and what may close it
# (a » the Grabar has too)
EN_END_RE = re.compile(r"[.?!…:][)\]\"'’”»]*$")
# Armenian letters and marks (։ ՛ ՜ ՞ ...)
ARMENIAN_RE = re.compile("[\u0531-\u058f\ufb13-\ufb17]")
LATIN_RE = re.compile("[A-Za-z]")
OLD_RE = re.compile("եւ|Եւ|ԵՒ")
# marks the Grabar may have, a translation may not add
MARKS = "«»[]"


def locked(line):
    """True for a line copied as it is."""
    return bool(LOCKED_RE.match(line))


def first(lines):
    """The first line number (from 1) in a list of
    them, or None."""
    return lines[0] if lines else None


def check(grabar, tr, lang):
    """What is wrong with a translation tr (lines) of
    grabar (lines) in lang ("hy" or "en"): a dict of
    counts, and the first line of each problem (from
    1, or None)."""
    whole = len(tr) >= len(grabar)
    g = grabar[: len(tr)]
    pairs = list(zip(g, tr))
    # English writes the marks in English (Chapter 1,
    # CHAPTERS 1-5, (Section 1), 1.): compared as the
    # Armenian marks they stand for, the case of the
    # Grabar's letters aside (Ժթ, ԺԹ)
    if lang == "en":
        marked = [(a, arm_marks(b)) for a, b in pairs]
    else:
        marked = pairs

    def differ(a, b):
        if lang != "en":
            return a != b
        # a letter of an alphabetical index may be
        # transliterated (Ա A, Գ G)
        if LETTER_RE.match(a) and LATIN_LETTER_RE.match(b):
            return False
        return a.upper() != b.upper()

    blank = [
        i + 1
        for i, (a, b) in enumerate(pairs)
        if (a.strip() == "") != (b.strip() == "")
    ]
    lock = [
        i + 1
        for i, (a, b) in enumerate(marked)
        if locked(a) and differ(a, b)
    ]
    # a chapter's mark at the end of its heading:
    # (Գլուխ. Ա) becomes (Գլուխ Ա), in English
    # (Chapter 1), its number kept
    num = [
        i + 1
        for i, (a, b) in enumerate(marked)
        if bool(NUMBER_RE.search(a))
        != bool(NUMBER_RE.search(b))
        or (
            NUMBER_RE.search(a)
            and NUMBER_RE.search(a)[1].upper()
            != NUMBER_RE.search(b)[1].upper()
        )
    ]
    marks = [
        i + 1
        for i, (a, b) in enumerate(pairs)
        if not locked(a)
        and sum(b.count(m) for m in MARKS)
        > sum(a.count(m) for m in MARKS)
    ]
    out = {
        "lines": f"{len(tr)} of {len(grabar)}",
        "lines_ok": len(tr) == len(grabar) or not whole,
        "blank": first(blank),
        "locked": first(lock),
        "chapter": first(num),
        "marks": first(marks),
    }
    if lang == "en":
        # the sentence ends; no Armenian left, but in
        # a Digilib section line copied ([Ա])
        out["no_end"] = first(
            [
                i + 1
                for i, (a, b) in enumerate(pairs)
                if a.rstrip().endswith("։")
                and not EN_END_RE.search(b.rstrip())
            ]
        )
        out["armenian"] = first(
            [
                i + 1
                for i, (a, b) in enumerate(pairs)
                if ARMENIAN_RE.search(b)
                and not (a == b and a.startswith("["))
            ]
        )
    else:
        out["no_end"] = first(
            [
                i + 1
                for i, (a, b) in enumerate(pairs)
                if a.rstrip().endswith("։")
                and not b.rstrip().endswith("։")
            ]
        )
        out["old_spelling"] = first(
            [
                i + 1
                for i, (_, b) in enumerate(pairs)
                if OLD_RE.search(b)
            ]
        )
        out["latin"] = first(
            [
                i + 1
                for i, (_, b) in enumerate(pairs)
                if LATIN_RE.search(b)
            ]
        )
    a = [(c["line"], c["n"].upper()) for c in contents(g)]
    b = [(c["line"], c["n"].upper()) for c in contents(tr)]
    out["contents"] = a == b
    return out


def ok(result):
    """True when check() found nothing wrong."""
    return all(
        v is None or v is True or isinstance(v, str)
        for v in result.values()
    )


def lang_of(path):
    """The language of a translation from its folder
    (TRANSLATIONS in nxgir_web.py): "en" under
    english/, else "hy"."""
    parts = str(path).replace("\\", "/").split("/")
    return "en" if "english" in parts else "hy"


def read_lines(path):
    """A file's lines, without the last newline."""
    with open(path, encoding="utf-8") as f:
        text = f.read()
    return text.removesuffix("\n").split("\n")


# what each line of the report means, when wrong
HELP = {
    "lines_ok": "the line count differs",
    "blank": "a blank line missing or extra, from",
    "locked": "a [..], ԳԼՈՒԽ or number line changed, at",
    "chapter": "a chapter's (Գլուխ X) mark differs, at",
    "marks": "« » or [ ] added, at",
    "no_end": "a sentence lost its end, at",
    "armenian": "Armenian left in the text, at",
    "old_spelling": "եւ instead of և, at",
    "latin": "Latin letters in the text, at",
    "contents": "the Contents differ from the Grabar",
}


def report(result):
    """The result as lines to print: each check, then
    OK or the problems in words."""
    out = [f"{k:13} {v}" for k, v in result.items()]
    bad = [
        HELP[k] + (f" line {v}" if type(v) is int else "")
        for k, v in result.items()
        if k in HELP and v is not None and v is not True
    ]
    out.append("OK" if not bad else "PROBLEMS:")
    out += ["  " + b for b in bad]
    return out
