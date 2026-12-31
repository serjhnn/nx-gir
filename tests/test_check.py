"""The check of a translation (nxgir_check.py,
scripts/check-translation.py)."""

import subprocess
import sys
from pathlib import Path

import nxgir_check as nc

ROOT = Path(__file__).resolve().parent.parent
SCRIPT = ROOT / "scripts" / "check-translation.py"

GRABAR = [
    "Գիրք · 1/2",
    "",
    "ԳԼՈՒԽ Ա-Բ",
    "",
    "Քարոզ ի բանն որ ասէ (Գլուխ. Ա)",
    "",
    "Երկու են ճանապարհք մարդկան։",
    "Որպէս ասէ (Տէր) մարգարէն։",
    "[Բ]",
    "Իսկ չարն եկամուտ է։",
]
ENGLISH = [
    "Book · 1/2",
    "",
    "CHAPTERS 1-2",
    "",
    "A sermon on the word that says (Chapter 1)",
    "",
    "The ways of men are two.",
    "As the prophet says (Lord).",
    "[Բ]",
    "But evil came from outside.",
]


def test_a_good_english_translation():
    r = nc.check(GRABAR, ENGLISH, "en")
    assert nc.ok(r), r
    assert r["lines"] == "10 of 10"
    assert r["contents"] is True
    assert nc.report(r)[-1] == "OK"


def test_a_part_not_yet_finished():
    r = nc.check(GRABAR, ENGLISH[:7], "en")
    assert nc.ok(r), r
    assert r["lines"] == "7 of 10"


def test_each_problem_names_its_line():
    bad = list(ENGLISH)
    bad[1] = "x"  # a blank line lost
    bad[2] = "CHAPTERS 1-3"  # a locked line
    bad[4] = "A sermon (Chapter 2)"  # the mark
    bad[6] = "The ways are «two»"  # marks, no end
    bad[7] = "As the մարգարէ says."  # Armenian
    r = nc.check(GRABAR, bad, "en")
    assert not nc.ok(r)
    assert r["blank"] == 2
    assert r["locked"] == 3
    assert r["chapter"] == 5
    assert r["marks"] == 7
    assert r["no_end"] == 7
    assert r["armenian"] == 8
    text = "\n".join(nc.report(r))
    assert "PROBLEMS:" in text
    assert "Armenian left in the text, at line 8" in text


def test_a_mark_in_capitals_is_locked():
    assert nc.locked("(ԳԼՈՒԽ Ի)")
    assert not nc.locked("(Գլուխ Ի)")
    g = GRABAR + ["(ԳԼՈՒԽ Ի)"]
    r = nc.check(g, ENGLISH + ["(CHAPTER 20)"], "en")
    assert nc.ok(r), r
    r = nc.check(g, ENGLISH + ["(ԳԼՈՒԽ Ի)"], "en")
    assert r["armenian"] == 11
    r = nc.check(g, ENGLISH + ["(CHAPTER 21)"], "en")
    assert r["locked"] == 11


def test_a_section_number_alone_is_locked():
    assert nc.locked("ԺԱ.")
    assert nc.locked("Լ")
    assert not nc.locked("11.")
    assert not nc.locked("Ա. Title")


def test_english_writes_the_marks_in_english():
    # Գլուխ Ա, (Պրակ Ա), Ա. and Ժթ become Chapter 1,
    # (Section 1), 1. and 19; « » the Grabar has may
    # close a sentence; an index letter may be Latin
    g = [
        "Գլուխ Ա ի մեծ ցանկէն",
        "(Պրակ Ա) Ընդ դէմ նեստորականացն։",
        "Ասէ. «Ես եմ լոյս»։",
        "Ա.",
        "Քարոզ (Գլուխ. Ժթ)",
        "Գ",
    ]
    en = [
        "Chapter 1 from the great index",
        "(Section 1) Against the Nestorians.",
        "He says, «I am the light».",
        "1.",
        "A sermon (Chapter 19)",
        "G",
    ]
    r = nc.check(g, en, "en")
    assert nc.ok(r), r
    r = nc.check(
        g, ["Գլուխ Ա from the great index", *en[1:]], "en"
    )
    assert r["armenian"] == 1
    r = nc.check(g, [*en[:3], "2.", *en[4:]], "en")
    assert r["locked"] == 4
    r = nc.check(
        g, [*en[:4], "A sermon (Chapter 18)", en[5]], "en"
    )
    assert r["chapter"] == 5


def test_a_line_too_many():
    r = nc.check(GRABAR, ENGLISH + ["More."], "en")
    assert not r["lines_ok"]
    assert not nc.ok(r)


def test_modern_armenian_rules():
    hy = [
        "Գիրք · 1/2",
        "",
        "ԳԼՈՒԽ Ա-Բ",
        "",
        "Քարոզ այն խոսքի մասին (Գլուխ Ա)",
        "",
        "Մարդկանց ճանապարհները երկուսն են։",
        "Ինչպես ասում է (Տերը) մարգարեն։",
        "[Բ]",
        "Իսկ չարը եկամուտ է։",
    ]
    assert nc.ok(nc.check(GRABAR, hy, "hy"))
    hy[6] = "Եւ two ճանապարհ"
    r = nc.check(GRABAR, hy, "hy")
    assert r["old_spelling"] == r["latin"] == 7
    assert r["no_end"] == 7


def test_lang_of():
    assert nc.lang_of("books/english/a/01.txt") == "en"
    assert nc.lang_of("books/ashkharhabar/a/01.txt") == "hy"


def test_the_script(tmp_path):
    g = tmp_path / "g.txt"
    t = tmp_path / "english" / "t.txt"
    t.parent.mkdir()
    g.write_text("\n".join(GRABAR) + "\n", "utf-8")
    t.write_text("\n".join(ENGLISH) + "\n", "utf-8")
    run = [sys.executable, str(SCRIPT), str(g), str(t)]
    res = subprocess.run(
        run, capture_output=True, text=True
    )
    assert res.returncode == 0, res.stdout + res.stderr
    assert res.stdout.rstrip().endswith("OK")
    t.write_text("\n".join(ENGLISH[:-1]) + "\nX\n", "utf-8")
    res = subprocess.run(
        run, capture_output=True, text=True
    )
    assert res.returncode == 1
    assert "sentence lost its end, at line 10" in res.stdout
