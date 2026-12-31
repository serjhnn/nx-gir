import nxgir_grabar as grabar
from nxgir_reader import (
    ERA_ARMENIAN,
    ERA_SELEUCID,
    MARGIN_NAMES,
    MARGINS,
    PANEL_HELPS,
    READ_HELP,
    SIDE_MIN,
    TEXT_MAX,
    WORD_RE,
    abbr_panel,
    arm_letters,
    arm_marks,
    arm_value,
    contents,
    en_marks,
    era_of,
    find,
    is_english,
    label_only,
    layout,
    margin,
    normalize,
    note_start,
    notes_panel,
    plain_markdown,
    pointer_rest,
    quote,
    references,
    row_x,
    sentence_of,
    sentence_starts,
    sentence_text,
    short,
    snippet,
    split,
    syriac_number,
    syriac_year,
    text_width,
    vertical,
    visible_rows,
    wrap_lines,
    year_ad,
)
from nxgir_ui import help_line

JOHN = (
    "Ի սկզբանէ էր Բանն, եւ Բանն էր առ Աստուած, "
    "եւ Աստուած էր Բանն։\n"
    "Նա էր ի սկզբանէ առ Աստուած։\n"
    "Եւ լոյսն ի խաւարի լուսաւորէր։"
)


def words_of(text):
    return [m.group() for m in WORD_RE.finditer(text)]


def test_words_skip_punctuation():
    assert words_of("Բանն, եւ Բանն։") == [
        "Բանն",
        "եւ",
        "Բանն",
    ]


def test_marks_stay_inside_words():
    assert words_of("ո՞վ ես դու") == ["ո՞վ", "ես", "դու"]
    assert words_of("ա՟ծ") == ["ա՟ծ"]


def test_normalize():
    assert normalize("Բանն") == normalize("բանն")
    assert normalize("ո՞վ") == "ով"
    # ' for the stress mark, as Digilib types it
    assert normalize("Լո'ւր") == normalize("լո՛ւր")
    assert normalize("Լո’ւր") == "լուր"
    assert normalize("և") == normalize("եւ")
    # the abbreviation mark is part of the word
    assert normalize("ա՟ծ") != normalize("ած")


def test_layout_fits_width():
    lay = layout(JOHN, 20)
    assert len(lay.lines) == 3
    assert all(len(r) <= 20 for r in lay.rows)


def test_layout_word_positions():
    lay = layout(JOHN, 20)
    for w in lay.words:
        row = lay.rows[w.row]
        assert row[w.col : w.col + len(w.text)] == w.text
    texts = [w.text for w in lay.words]
    assert texts == words_of(JOHN)


def test_layout_keeps_source_lines():
    lay = layout(JOHN, 20)
    first = [w for w in lay.words if w.text == "Նա"][0]
    assert first.line == 1


def test_word_count_same_at_any_width():
    n = len(layout(JOHN, 80).words)
    assert len(layout(JOHN, 12).words) == n


def test_references_ignore_case():
    lay = layout(JOHN, 80)
    words = lay.words
    i = [w.text for w in words].index("եւ")
    refs = references(words, i)
    assert [words[j].text for j in refs] == [
        "եւ",
        "եւ",
        "Եւ",
    ]


def test_references_count():
    words = layout(JOHN, 80).words
    i = [w.text for w in words].index("Բանն")
    assert len(references(words, i)) == 3


def test_find_wraps_around():
    words = layout(JOHN, 80).words
    last = len(words) - 1
    hit = find(words, "ԲԱՆՆ", last)
    assert words[hit].text == "Բանն"
    assert find(words, "զզզ", 0) is None


def test_vertical_nearest_column():
    lay = layout("ա բբբբ գ\nդդդդդդ ե\nզ", 80)
    words = lay.words
    i = [w.text for w in words].index("բբբբ")
    down = vertical(words, i, 1)
    assert words[down].text == "դդդդդդ"
    assert words[vertical(words, down, 1)].text == "զ"
    last = len(words) - 1
    assert vertical(words, last, 1) == last
    assert vertical(words, 0, -1) == 0


def test_line_columns():
    lay = layout(JOHN, 12)
    for w in lay.words:
        line = lay.lines[w.line]
        assert line[w.lcol : w.lcol + len(w.text)] == w.text


def test_snippet_short_text_unchanged():
    assert snippet("ա բ գ", 2, 1, 20) == ("ա բ գ", 2)


def test_snippet_keeps_word_in_view():
    text = "ա" * 30 + " Բանն " + "բ" * 30
    col = text.index("Բանն")
    for width in (8, 12, 20, 40):
        piece, c = snippet(text, col, 4, width)
        assert len(piece) == width
        assert piece[c : c + 4] == "Բանն"
        assert piece[0] == "…" and piece[-1] == "…"


def test_snippet_at_ends():
    text = "Բանն " + "բ" * 40
    piece, c = snippet(text, 0, 4, 10)
    assert c == 0 and piece.startswith("Բանն")
    assert piece.endswith("…")
    text = "բ" * 40 + " Բանն"
    piece, c = snippet(text, 41, 4, 10)
    assert piece.endswith("Բանն") and piece[0] == "…"
    assert piece[c : c + 4] == "Բանն"


def test_split_no_panel():
    text, panel, side = split(20, 60, "auto", 0)
    assert panel is None and not side
    assert (text.h, text.w) == (17, 60)


def test_split_auto_narrow_below():
    text, panel, side = split(30, 50, "auto", 4)
    assert not side
    assert panel.h == 4 and panel.w == 50
    assert text.h + panel.h == 27
    assert panel.y == text.y + text.h


def test_split_below_is_capped():
    text, panel, side = split(30, 50, "auto", 100)
    assert panel.h == 27 // 2
    assert text.h == 27 - panel.h


def test_split_auto_wide_side():
    text, panel, side = split(30, SIDE_MIN, "auto", 4)
    assert side
    assert panel.h == text.h == 27
    assert text.w + 1 + panel.w == SIDE_MIN
    assert 30 <= panel.w <= 50
    assert panel.x == text.w + 1


def test_split_modes():
    assert not split(30, 120, "below", 4)[2]
    assert split(30, 70, "side", 4)[2]
    # too narrow for a side panel: falls back to below
    assert not split(30, 50, "side", 4)[2]


def test_row_x_narrow_screen():
    # phone: 10% margin (4 columns) at each side
    assert margin(40) == 4
    assert text_width(40) == 32
    assert row_x(40, 10, "left") == 4
    assert row_x(40, 10, "center") == 4 + (32 - 10) // 2
    assert row_x(40, 32, "center") == 4


def test_margins_on_both_sides():
    for w in (20, 34, 42, 60, 80, 100, 160):
        cw = text_width(w)
        left = row_x(w, cw, "left")
        right = w - left - cw
        assert left >= margin(w), w
        assert right >= margin(w), w
        assert margin(w) >= 1


def test_every_margin_keeps_both_sides():
    for size in MARGINS:
        assert size in MARGIN_NAMES
        for w in (20, 40, 60, 100, 160):
            cw = text_width(w, size)
            left = row_x(w, cw, "left", size)
            right = w - left - cw
            assert left >= margin(w, size) >= 1
            assert right >= margin(w, size)


def test_margins_change_width_on_phone():
    # 40 columns: 4, 6, 8, 2 and 1 empty at each side
    widths = [text_width(40, m) for m in MARGINS]
    assert widths == [32, 28, 24, 36, 38]


def test_margins_change_width_on_wide_screen():
    # the column cap follows the margins, so z also
    # shows where the cap, not the margin, decides
    widths = [text_width(200, m) for m in MARGINS]
    assert widths[0] == TEXT_MAX
    assert widths[1] < widths[0]
    assert widths[2] < widths[1]
    assert widths[3] > widths[0]
    assert widths[4] > widths[3]


def test_read_help_grows_with_width():
    phone = help_line(READ_HELP, 40)
    assert len(phone) < 40
    assert phone.endswith("q back")
    wide = help_line(READ_HELP, 200)
    for k, what, _ in READ_HELP:
        assert f"{k} {what}" in wide
    assert "z margins" in help_line(READ_HELP, 100)


def test_panel_helps_fit():
    for items in PANEL_HELPS.values():
        for w in range(10, 120):
            t = help_line(items, w)
            if t != help_line(items, 1):
                assert len(t) < w


def test_row_x_wide_screen_centers_column():
    left = row_x(100, 10, "left")
    assert left == (100 - TEXT_MAX) // 2
    full = row_x(100, TEXT_MAX, "center")
    assert full == left


def test_vertical_uses_screen_columns():
    # with centered rows, "գ" (short row) sits under
    # the middle of the long row above it
    lay = layout("աաա բբբ գգգ\nդ", 80)
    words = lay.words
    rows = lay.rows

    def centered(row):
        return row_x(40, len(rows[row]), "center")

    i = [w.text for w in words].index("բբբ")
    assert vertical(words, i, 1, centered) == 3
    j = vertical(words, 3, -1, centered)
    assert words[j].text == "բբբ"
    # left-aligned: "դ" is under the first word
    assert words[vertical(words, 3, -1)].text == "աաա"


def test_visible_rows():
    # single spacing: one text row per screen row
    assert visible_rows(10, 0) == 10
    # double: rows 0, 2, 4, 6, 8 (the last gap is cut)
    assert visible_rows(10, 1) == 5
    assert visible_rows(9, 1) == 5
    # triple: rows 0, 3, 6, 9
    assert visible_rows(10, 2) == 4
    assert visible_rows(1, 2) == 1
    assert visible_rows(0, 1) == 1


def test_abbr_panel():
    p = abbr_panel("ա՟ծ")
    assert p.kind == "abbr" and p.title == "ա՟ծ"
    assert p.entries[0].text == "ա՟ծ → Աստուած"
    assert all(e.target == -1 for e in p.entries)
    # no abbreviation: what the word means
    p = abbr_panel("լուսնի")
    assert p.entries[0].text == "լուսին · noun"
    assert abbr_panel("քքքք") is None


def test_abbr_panel_wraps():
    p = abbr_panel("սէր")
    p.wrap(20)
    texts = [e.text for e in p.entries]
    assert all(len(t) <= 20 for t in texts)
    assert len(texts) > len(p.text)
    p.sel = len(texts) - 1
    p.wrap(200)
    assert p.sel == len(p.entries) - 1


def test_abbr_panel_hy():
    p = abbr_panel("լուսնի", lang="hy")
    assert p.lang == "hy" and p.title == "լուսնի · hy"
    assert p.entries[0].text == "լուսին · գոյական"
    # an abbreviation is the same in both
    p = abbr_panel("ա՟ծ", lang="hy")
    assert p.entries[0].text == "ա՟ծ → Աստուած"
    assert abbr_panel("քքքք", lang="hy") is None


def test_abbr_panel_hy_falls_back_to_english():
    word = next(
        w
        for k, ws in grabar.vocabulary()[0].items()
        for w in ws
        if not grabar.define(w.word, lang="hy")
    ).word
    p = abbr_panel(word, lang="hy")
    texts = [e.text for e in p.entries]
    assert texts[0] == "no Armenian meaning; English:"
    assert texts[-1].startswith("Source: Wiktionary")


def test_wrap_lines():
    out = wrap_lines(["a b c", "  dd ee ff gg"], 8)
    assert out == ["a b c", "  dd ee", "    ff", "    gg"]


SENTENCES = (
    "Գլուխ Ա\n"
    "\n"
    "Ի սկզբանէ էր Բանն. եւ Բանն էր։ Նա էր\n"
    "ի սկզբանէ առ Աստուած։\n"
    "Վերջ"
)


def sentences(text, width=12):
    lay = layout(text, width)
    starts = sentence_starts(lay)
    n = len(lay.words)
    ends = starts[1:] + [n]
    return (
        lay,
        starts,
        [
            sentence_text(lay, a, b)
            for a, b in zip(starts, ends)
        ],
    )


def test_sentences():
    _, _, texts = sentences(SENTENCES)
    # a heading, then ։ ends a sentence (not .); one
    # runs over two lines; the last needs no ։
    assert texts == [
        "Գլուխ Ա",
        "Ի սկզբանէ էր Բանն. եւ Բանն էր",
        "Նա էր ի սկզբանէ առ Աստուած",
        "Վերջ",
    ]
    # the same at any width
    assert sentences(SENTENCES, 80)[2] == texts


def test_sentence_of():
    lay, starts, _ = sentences(SENTENCES)
    n = len(lay.words)
    i = [w.text for w in lay.words].index("Աստուած")
    assert sentence_of(starts, i, n) == (
        starts[2],
        starts[3],
    )
    assert sentence_of(starts, n - 1, n) == (n - 1, n)


def test_quote():
    assert quote("կարճ") == "կարճ"
    q = quote("Ի սկզբանէ էր Բանն, եւ Բանն էր", 20)
    assert q == "Ի սկզբանէ էր Բանն…"
    assert len(q) <= 20


def test_note_start_follows_its_sentence():
    lay, starts, _ = sentences(SENTENCES)
    note = {"pos": [2, 7], "quote": "Նա էր ի…"}
    assert note_start(lay, starts, note) == starts[2]
    # a line added above: the position is off by one,
    # the quote finds the sentence again
    lay2, starts2, _ = sentences("Նոր։\n" + SENTENCES)
    assert note_start(lay2, starts2, note) == starts2[3]


def test_notes_panel():
    lay, starts, _ = sentences(SENTENCES)
    notes = [
        {
            "pos": [2, 0],
            "quote": "Ի…",
            "text": "a b c d e f",
        },
        {"pos": [4, 0], "quote": "Վերջ", "text": "end"},
    ]
    p = notes_panel(lay, starts, notes, starts[2], 14)
    # the last note at or before the cursor
    assert p.entries[p.sel].item == 0
    first = p.entries[0]
    assert (
        first.label == "   3 " and first.target == starts[1]
    )
    assert first.text.startswith("Ի սկզբանէ")
    # the note text is wrapped under it
    assert [e.text for e in p.entries if e.item == 0][
        1:
    ] == [
        "a b c d e",
        "f",
    ]
    # j moves to the next note, not the next row
    p.step(1)
    assert p.entries[p.sel].text.startswith("Վերջ")
    p.step(1)
    assert p.entries[p.sel].item == 1
    p.step(-1)
    assert p.sel == 0
    # wider: wrapped again, the same note selected
    p.step(1)
    p.wrap(60)
    assert p.entries[p.sel].item == 1
    assert len(p.entries) == 4


def test_plain_markdown():
    text = (
        "# Пустота и путь (Пс 118:33-37)\n"
        "\n"
        "> “Դարձրո՛ւ աչքերս”\n"
        ">\n"
        "> ՍԱՂՄՈՍՆԵՐ 118:37\n"
        "Text with **bold**, *it* and [a link](http://x).\n"
        "## Two ##\n"
        "2 * 3 * 4, #5"
    )
    assert plain_markdown(text).splitlines() == [
        "Пустота и путь (Пс 118:33-37)",
        "",
        "“Դարձրո՛ւ աչքերս”",
        "",
        "ՍԱՂՄՈՍՆԵՐ 118:37",
        "Text with bold, it and a link.",
        "Two",
        "2 * 3 * 4, #5",
    ]


def test_markdown_line():
    from nxgir_reader import markdown_line

    m = markdown_line("Text with **bold**, *it* and __b__.")
    assert m.text == "Text with bold, it and b."
    assert [m.text[a:b] for a, b, _ in m.spans] == [
        "bold",
        "it",
        "b",
    ]
    assert [k for _, _, k in m.spans] == ["b", "i", "b"]
    assert not m.heading and not m.quote
    m = markdown_line("## Two ##")
    assert (m.text, m.heading) == ("Two", 2)
    m = markdown_line("> a *quoted* word")
    assert m.quote and m.text == "a quoted word"
    assert m.spans == [[2, 8, "i"]]
    assert markdown_line("2 * 3 * 4, #5").spans == []
    # a link before the emphasis: places are counted
    # in the text without the link's address
    m = markdown_line("[x](http://y) **z**")
    assert m.text == "x z" and m.spans == [[2, 3, "b"]]


def old_plain_markdown(text):
    """plain_markdown() before markdown_line()."""
    from nxgir_reader import (
        MD_EMPH,
        MD_HEAD,
        MD_LINK,
        MD_QUOTE,
    )

    out = []
    for line in text.splitlines():
        line = MD_QUOTE.sub("", line)
        line = MD_HEAD.sub("", line)
        line = MD_LINK.sub(r"\1", line)
        line = MD_EMPH.sub(r"\2", line)
        out.append(line)
    return "\n".join(out)


def test_plain_markdown_unchanged():
    """The text, and so every saved position, is the
    same as before bold and italic were shown."""
    from pathlib import Path

    root = Path(__file__).parent.parent
    texts = [
        p.read_text(encoding="utf-8")
        for d in ("interpretations", "data", "books")
        for p in sorted((root / d).rglob("*"))
        if p.suffix in (".md", ".txt")
    ]
    texts.append(
        "**a *b* c** *x **y** z* ***w*** _u_ __v__\n"
        "> > # not a heading\n"
        "#no space\n####### seven\n"
    )
    for t in texts:
        assert plain_markdown(t) == old_plain_markdown(t)


def test_contents_of_sermons():
    lines = [
        "Գիրք · 13/24",
        "",
        "ԳԼՈՒԽ ՃԶ-ՃԺ",
        "",
        "Նորին քարոզ. ի Բանն (Տեսի կին մի։)",
        "Յայտ. 17. 3։",
        "(Գլուխ. ՃԶ)",
        "",
        "Գլուխը խոնարհեալ։",
        "(Գլուխ ՃԷ)",
        "Նորին քարոզ։ (Մի շնար։) Ել. 20։ (Գլուխ. ՃԸ)",
        "Գլուխ Դ. Նորին քարոզ վասն ծննդեանն։",
        "Քարոզ. Բ. Որոտնեցւոյ։",
        "Քարոզ վասն տարեմտին։",
        "",
        "Յայլմէ քարոզ։",
        "Սաղ. 131. 9. (Գլուխ ԽԱ. )",
        "Գլուխ Ա",
    ]
    assert contents(lines)[1:] == [
        {
            "line": 2,
            "n": "",
            "title": "ԳԼՈՒԽ ՃԶ-ՃԺ",
            "level": 1,
        },
        {
            "line": 4,
            "n": "ՃԶ",
            "title": "Նորին քարոզ. ի Բանն (Տեսի կին մի։)",
            "level": 2,
        },
        # its heading is the line above, no empty
        # line between: from the empty line
        {
            "line": 8,
            "n": "ՃԷ",
            "title": "Գլուխը խոնարհեալ։",
            "level": 2,
        },
        {
            "line": 10,
            "n": "ՃԸ",
            "title": "Նորին քարոզ։ (Մի շնար։) Ել. 20։",
            "level": 2,
        },
        {
            "line": 11,
            "n": "Դ",
            "title": "Նորին քարոզ վասն ծննդեանն։",
            "level": 2,
        },
        # Քարոզ and a number, without Գլուխ
        {
            "line": 12,
            "n": "Բ",
            "title": "Որոտնեցւոյ։",
            "level": 2,
        },
        {
            "line": 15,
            "n": "ԽԱ",
            "title": "Յայլմէ քարոզ։",
            "level": 2,
        },
        {"line": 17, "n": "Ա", "title": "", "level": 2},
    ]
    # a number with no heading above it is left out
    assert contents(["(Գլուխ. Ա)"]) == []
    # the reference in English, on the number's line
    en = [
        "A sermon.",
        "(Unless one.)",
        "John 3:5 (Գլուխ ԼԲ)",
    ]
    assert contents(["x", ""] + en)[1:] == [
        {
            "line": 2,
            "n": "ԼԲ",
            "title": "A sermon.",
            "level": 2,
        },
    ]


def test_contents_of_sections():
    lines = [
        "Գիրք · 1/2",
        "",
        "[Ա]",
        "",
        "ՅԱՂԱԳՍ ԴԱՏԱՒՈՐԱՑ",
        "",
        "Առաջին դատաւոր։",
        "[Բ]",
        "[Գ]",
        "Տեքստ։",
        "[ԺԲ]",
    ]
    assert contents(lines)[1:] == [
        {
            "line": 2,
            "n": "Ա",
            "title": "ՅԱՂԱԳՍ ԴԱՏԱՒՈՐԱՑ",
            "level": 2,
        },
        # a section with no title of its own
        {"line": 7, "n": "Բ", "title": "", "level": 2},
        {
            "line": 8,
            "n": "Գ",
            "title": "Տեքստ։",
            "level": 2,
        },
        {"line": 10, "n": "ԺԲ", "title": "", "level": 2},
    ]


def test_contents_of_section_label_variants():
    lines = [
        "Գիրք · 2/3",
        "",
        "ՂԴ (ԿԲ I)",
        "",
        "Առաջին բաժին։",
        "ՂԶ (ԿԳ 1)",
        "",
        "Երկրորդ բաժին։",
        "ՃԱ (Կէ)",
        "",
        "Երրորդ բաժին։",
    ]
    got = [
        (e["n"], e["title"])
        for e in contents(lines)
        if not e.get("start")
    ]
    assert got == [
        ("ՂԴ", "Առաջին բաժին։"),
        ("ՂԶ", "Երկրորդ բաժին։"),
        ("ՃԱ", "Երրորդ բաժին։"),
    ]


def test_short_cuts_at_a_word():
    assert short("ա  բ") == "ա բ"
    assert short("աբգ դեզ էըթ", 9) == "աբգ դեզ…"


def test_contents_word_glukh_is_not_a_chapter():
    # a sentence that starts with the word գլուխ
    # ("head") is no chapter; a numeral, even
    # mixed case (Ժէ) or a word (առաջին), is
    lines = [
        "Գլուխ գոլով մեր եւ լեզու։",
        "Գլուխ Ժէ ի մեծ ցանկէն",
        "Գլուխ Ա՝ մեծ ցանկից։",
        "Գլուխ առաջին Քարոզ։",
        "Գլուխ Աստուած է։",
    ]
    got = [
        (e["n"], e["title"])
        for e in contents(lines)
        if not e.get("start")
    ]
    assert got == [
        ("Ժէ", "ի մեծ ցանկէն"),
        ("Ա", "մեծ ցանկից։"),
        ("առաջին", "Քարոզ։"),
    ]


def test_contents_title_from_the_next_line():
    # "ի մեծ ցանկէն" ("from the great list") says
    # nothing: the next line is the title; a bare
    # number keeps no title
    lines = [
        "Գլուխ Ա ի մեծ ցանկէն",
        "",
        "Առաջին պրակ հատորիս։",
        "Գլուխ Բ՝ Մեծ ցանկից։",
        "Երկրորդ պրակ։",
        "Գլուխ Գ",
        "Եւ եղեւ։",
    ]
    got = [
        (e["n"], e["title"])
        for e in contents(lines)
        if not e.get("start")
    ]
    assert got == [
        ("Ա", "Առաջին պրակ հատորիս։"),
        ("Բ", "Երկրորդ պրակ։"),
        ("Գ", ""),
    ]
    assert pointer_rest("ի մեծ ցանկէն") == ""
    assert pointer_rest("ի մեծն ցանկէն") == ""
    assert pointer_rest("ի մեծ Ցանկէն։ Նախերգան") == (
        "Նախերգան"
    )
    assert pointer_rest("") is None


def test_contents_title_label_takes_more_lines():
    # a title that only numbers the chapter takes the
    # next line, and still a label, the one after
    lines = [
        "Գլուխ Բ ի մեծ ցանկէն",
        "",
        "Վեցերորդ Պրակ Հատորիս։",
        "Յաղագս ճանաչմանն Աստուծոյ",
        "Գլուխ Դ ի մեծ ցանկէն",
        "Պրակ եւ Հարցումն ա։",
        "Երկրորդ Հատոր։",
        "Առարկութիւնք Արիոսի։",
        "Այլ տող։",
        "Գլուխ Ե ի մեծ ցանկէն",
        "(Պրակ Ա) Ընդ դէմ նեստորականացն։",
        "Որք զբանն ասեն։",
    ]
    got = [
        (e["n"], e["title"])
        for e in contents(lines)
        if not e.get("start")
    ]
    assert got == [
        (
            "Բ",
            "Վեցերորդ Պրակ Հատորիս։ Յաղագս"
            " ճանաչմանն Աստուծոյ",
        ),
        (
            "Դ",
            "Պրակ եւ Հարցումն ա։ Երկրորդ Հատոր։"
            " Առարկութիւնք Արիոսի։",
        ),
        ("Ե", "ի մեծ ցանկէն"),
        ("Ա", "Ընդ դէմ նեստորականացն"),
    ]
    assert label_only("Եւ Առաջին Պրակ Երկրորդ Հատորիս։")
    assert label_only("Մեր հատորի վեցերորդ տրակտատը։")
    assert not label_only("ՎԱՍՆ Հոգւոյն Սրբոյ։")


def test_contents_english_chapter_lines():
    # an English part writes its marks in English:
    # read as the Armenian ones, the titles in English;
    # its labels (Section and Question 1.) take the
    # next line too
    lines = [
        "Book · 1/2",
        "Chapter 2 from the great index",
        "",
        "The Sixth Section of This Volume.",
        "On the knowledge of God",
        "Chapter 5 from the great index",
        "Section and Question 1.",
        "",
        "The objections of Arius.",
        "Chapter 7 from the great index",
        "(Section 1) Against the Nestorians.",
        "CHAPTERS 8-9",
        "A sermon (Chapter 8)",
        "12.",
        "The twelfth.",
    ]
    got = [
        (e["n"], e["title"])
        for e in contents(lines)
        if not e.get("start")
    ]
    assert got == [
        (
            "Բ",
            "The Sixth Section of This Volume."
            " On the knowledge of God",
        ),
        (
            "Ե",
            "Section and Question 1."
            " The objections of Arius.",
        ),
        ("Է", "from the great index"),
        ("Ա", "Against the Nestorians."),
        ("", "CHAPTERS 8-9"),
        ("Ը", "A sermon"),
    ]
    assert pointer_rest("from the great index") == ""
    assert label_only("Section and Question 12.")
    assert not label_only("On the Holy Spirit.")


def test_english_marks_both_ways():
    for en, hy in [
        ("CHAPTERS 1-5", "ԳԼՈՒԽ Ա-Ե"),
        ("(CHAPTER 20)", "(ԳԼՈՒԽ Ի)"),
        ("A sermon (Chapter 125)", "A sermon (Գլուխ ՃԻԵ)"),
        (
            "Chapter 3 from the index",
            "Գլուխ Գ from the index",
        ),
        ("(Section 2) Against.", "(Պրակ Բ) Against."),
        (
            "Chapter 9. On the Angels.",
            "Գլուխ Թ. On the Angels.",
        ),
        ("14.", "ԺԴ."),
        ("7", "Է"),
    ]:
        assert arm_marks(en) == hy
        assert en_marks(hy) == en
    assert arm_marks("Chapter one") == "Chapter one"
    assert en_marks("(Գլուխ Ժթ)") == "(Chapter 19)"
    assert arm_letters(1984) == "ՌՋՁԴ"
    assert arm_value("ՌՋՁԴ") == 1984
    assert arm_value("x") is None
    assert is_english(["Chapter 1", "A."])
    assert not is_english(["Chapter 1", "Ա."])
    assert is_english(["Chapter 1", "[Ա]"])


def test_contents_pointer_with_a_title_after_it():
    lines = [
        "Գլուխ Լ ի մեծ Ցանկէն։ Նախերգան Հատորիս",
        "Զանսկիզբն սկզբան։",
        "Գլուխ ԼԲ ի մեծն ցանկէն",
        "",
        "(Պրակ ԺԲ) Յետ այսորիկ հարցանելի է։",
    ]
    got = [
        (e["n"], e["title"])
        for e in contents(lines)
        if not e.get("start")
    ]
    assert got == [
        ("Լ", "Նախերգան Հատորիս"),
        ("ԼԲ", "ի մեծն ցանկէն"),
        ("ԺԲ", "Յետ այսորիկ հարցանելի է"),
    ]


def test_contents_start_entry():
    # text before the first heading: an entry for the
    # start comes first; none when the heading is the
    # first line
    lines = [
        "Գիրք · 1/2",
        "",
        "Նախաբան։",
        "Գլուխ Ա",
        "Տեքստ։",
    ]
    got = contents(lines)
    assert got[0] == {
        "line": 0,
        "n": "",
        "title": "Գիրք · 1/2",
        "level": 1,
        "start": True,
    }
    assert [e["n"] for e in got] == ["", "Ա"]
    lines = ["", "Գլուխ Ա", "Տեքստ։"]
    assert [e["n"] for e in contents(lines)] == ["Ա"]
    assert contents(["Գիրք", "Տեքստ"]) == []


def test_contents_of_prak_sections():
    lines = [
        "Գիրք · 2/12",
        "",
        "(Պրակ բ) Հարցմունք առ երկաբնակսն։ Հարց։",
        "",
        "Տեքստ։",
        "(Պրակ Գ)",
        "Հարց։",
        "",
        "Ի՞նչ է հանգիստ մտացն։",
        "Տեքստ։",
        "Գլուխ Ը ի մեծ ցանկէն։",
        "Պարտ է գիտել։",
        "Տեքստ։",
        "",
        "(Պրակ Դ)",
        "(Պրակ. Ե) Վասն ազգին։",
    ]
    got = [
        (e["line"], e["n"], e.get("kind"), e["title"])
        for e in contents(lines)
    ]
    assert got == [
        (0, "", None, "Գիրք · 2/12"),
        (2, "Բ", "Պրակ", "Հարցմունք առ երկաբնակսն"),
        (5, "Գ", "Պրակ", "Ի՞նչ է հանգիստ մտացն։"),
        (10, "Ը", None, "ի մեծ ցանկէն։"),
        (14, "Դ", "Պրակ", ""),
        (15, "Ե", "Պրակ", "Վասն ազգին"),
    ]


def test_contents_of_a_geography_by_ordinals():
    # a book of regions: lines that start with an
    # ordinal and ՝, when there are enough of them and
    # no other heading
    names = [
        "Առաջին՝ Սպանիա երեքանկիւնի իմն ձեւով կալով, է։",
        "Երկրորդ՝ Բրիտանացւոցն է, որ են երկու կղզիք։",
        "/171a/ Երրորդ՝ Գաղիոս է։",
        "Իսկ չորրորդն՝ ընդ Ռոդոս, որ է միջին։",
        "Քսան եւ միերորդ՝ Երկրորդ Հայք են։",
    ]
    lines = ["Աշխարհացոյց"]
    for x in names:
        lines += ["", x, "Տեքստ։"]
    got = contents(lines)
    assert [e["title"] for e in got] == [
        "Աշխարհացոյց",
        "Առաջին · Սպանիա",
        "Երկրորդ · Բրիտանացւոցն",
        "Երրորդ · Գաղիոս",
        "Չորրորդ · ընդ Ռոդոս",
        "Քսան եւ միերորդ · Երկրորդ Հայք",
    ]
    assert all(e["n"] == "" for e in got)
    assert got[0].get("start")
    # a few of them are running text, not regions
    assert contents(lines[:9]) == []
    # a real heading wins: the ordinals are then text
    assert [
        e["n"] for e in contents(lines + ["Գլուխ Ա"])
    ] == [
        "",
        "Ա",
    ]


def test_contents_geography_and_its_translation():
    from pathlib import Path

    root = Path(__file__).resolve().parent.parent
    g = root / "books/grabar/anania-shirakatsi"
    t = root / "books/ashkharhabar/anania-shirakatsi"
    name = "15-ashkharhacuyc/01.txt"
    if not (g / name).exists() or not (t / name).exists():
        return
    a = contents((g / name).read_text().split("\n")[:-1])
    b = contents((t / name).read_text().split("\n")[:-1])
    assert len(a) > 40
    assert [e["line"] for e in a] == [e["line"] for e in b]


SONGS = [
    "Ա. ՏԱՂ ՅԱՐՈՒԹԵԱՆ. ԳՐԻԳՈՐ ՆԱՐԵԿԱՑՒՈՅՆ ԱՍԱՑԵԱԼ",
    "Բ. ՏԱՂ ՅԱՒՐՀՆԵԼ, ՋՐՈՅՆ",
    "Գ. ՏԱՂ ԾՆՆԴԵԱՆ",
    "Դ. ՔԱՐՈԶ ՀԱՄՕՐԷՆ",
    "Ե. ՓՈԽ",
    "Էա. ՄԵՂԵԴԻ ՂԱԶԱՐՈՒ ՅԱՐՈՒԹԵԱՆ",
]


def test_contents_of_numbered_songs():
    # songs numbered in letters, titles in capitals,
    # when there are enough of them and no other
    # heading; a heading written twice is one entry
    lines = ["Գանձեր · 1/1", "", "Տաղեր, Փոխեր"]
    for x in SONGS:
        lines += ["", x, "Սայլն այն իջանէր ի լեռնէն։"]
    # the short form, then the full one
    lines[4:4] = ["Ա. ՏԱՂ ՅԱՐՈՒԹԵԱՆ", ""]
    got = contents(lines)
    assert [e["n"] for e in got] == [
        "",
        "Ա",
        "Բ",
        "Գ",
        "Դ",
        "Ե",
        "Էա",
    ]
    assert got[0].get("start")
    # the first of the two lines, with the longer title
    assert got[1]["line"] == 4
    assert got[1]["title"].startswith("ՏԱՂ ՅԱՐՈՒԹԵԱՆ.")
    assert got[1]["level"] == 2
    # a short title (ՓՈԽ) is a song too
    assert got[5]["title"] == "ՓՈԽ"
    # a few are a note, not a list of songs
    assert contents(lines[:12]) == []
    # a real heading wins: the songs are then text
    got = contents(lines + ["Գլուխ Ա"])
    assert [e["n"] for e in got] == ["", "Ա"]


def test_numbered_lines_in_lowercase_are_text():
    # "Ա. Սայլն ..." is a verse, not a heading
    lines = []
    for x in "ԱԲԳԴԵԶ":
        lines += [f"{x}. Սայլն այն իջանէր ի լեռնէն։", ""]
    assert contents(lines) == []


def test_contents_of_chapters_with_a_lone_number():
    # Agathangelos: "Ա." on a line of its own, then the
    # text, which repeats the number
    lines = ["Title · 1/1", ""]
    for x in "ԱԲԳԴԵ":
        lines += [f"{x}.", "", f"{x}. Իսկ ի գալուստ ամին։"]
    c = contents(lines)
    assert c[0].get("start")
    c = c[1:]
    assert [e["n"] for e in c] == list("ԱԲԳԴԵ")
    assert c[0]["title"] == "Իսկ ի գալուստ ամին։"
    assert c[0]["line"] == 2
    # fewer than five are not chapters
    assert contents(lines[:8]) == []


def test_contents_of_first_section_with_word():
    lines = ["Գիրք · 1/1", "", "[Գլուխ Ա]", "Տեքստ։", "[Բ]"]
    got = contents(lines)
    assert [(e["n"], e["line"]) for e in got[1:]] == [
        ("Ա", 2),
        ("Բ", 4),
    ]


def test_contents_of_modes_by_ordinals():
    # Եղիշէ: Առաջին յեղանակ՝ Ժամանակն (the list in the
    # preface has a space before ՝ and is text)
    names = ["Առաջին", "Երկրորդ", "Երրորդ", "Չորրորդ"]
    names += ["Հինգերորդ", "Վեցերորդ", "Եւթներորդ"]
    lines = ["Գիրք · 1/1", "", "Առաջին ՝ զԺամանակն ։"]
    for n in names:
        lines += [
            "",
            f"{n} յեղանակ՝ Վասն իրաց եւ այլոց",
            "Տեքստ։",
        ]
    got = contents(lines)
    assert len(got) == 8
    assert got[1]["title"] == "Առաջին · Վասն իրաց եւ այլոց"
    assert got[1]["line"] == 4


def test_contents_of_modes_in_modern_spelling():
    # the translation writes եղանակ, without յ
    names = ["Առաջին", "Երկրորդ", "Երրորդ"]
    lines = ["Գիրք · 1/1", "", "Առաջին ՝ Ժամանակը։"]
    for n in names:
        lines += ["", f"{n} եղանակ՝ Ժամանակը", "Տեքստ։"]
    got = contents(lines)
    assert [e["line"] for e in got[1:]] == [4, 7, 10]
    assert got[1]["title"] == "Առաջին · Ժամանակը"


def test_contents_of_critical_edition_sections():
    lines = [
        "Գիրք · 1/1",
        "",
        "Ա (Ա)",
        "",
        "Ա. 1ա",
        "1 Անմարմին է Աստուած։",
        "Բ (Ա II)",
        "Ա. 2ա",
        "110 Ընդէ՞ր ասէ։",
    ]
    got = contents(lines)
    assert [(e["n"], e["title"]) for e in got[1:]] == [
        ("Ա", "Անմարմին է Աստուած։"),
        ("Բ", "Ընդէ՞ր ասէ։"),
    ]


def test_contents_of_notes_and_appendix_headings():
    lines = [
        "Գիրք · 3/3",
        "",
        "ԾԱՆՕԹԱԳՐՈՒԹԻՒՆՆԵՐ",
        "Ա. 4 ...",
        "",
        "ՅԱՒԵԼՈՒԱԾ",
        "Տեքստ։",
    ]
    got = contents(lines)
    assert [e["title"] for e in got[1:]] == [
        "ԾԱՆՕԹԱԳՐՈՒԹԻՒՆՆԵՐ",
        "ՅԱՒԵԼՈՒԱԾ",
    ]
    assert got[1]["level"] == 1


def test_contents_of_translated_notes_headings():
    lines = [
        "Գիրք · 3/3",
        "",
        "ԾԱՆՈԹԱԳՐՈՒԹՅՈՒՆՆԵՐ",
        "Ա. 4 ...",
        "",
        "ՀԱՎԵԼՎԱԾ",
        "Տեքստ։",
    ]
    got = contents(lines)
    assert [e["title"] for e in got[1:]] == [
        "ԾԱՆՈԹԱԳՐՈՒԹՅՈՒՆՆԵՐ",
        "ՀԱՎԵԼՎԱԾ",
    ]
    assert got[1]["level"] == 1


def test_contents_of_titled_numbers():
    lines = ["Գիրք · 1/1", ""]
    for n in "ԱԲԳԴԵ":
        lines += [
            f"{n}. Յաղագս {n}",
            "",
            n,
            "ՅԱՂԱԳՍ",
            "1 Տեքստ։",
        ]
    got = contents(lines)
    assert [(e["n"], e["title"]) for e in got[1:]] == [
        (n, f"Յաղագս {n}") for n in "ԱԲԳԴԵ"
    ]


def test_contents_of_titled_lines_alone():
    lines = ["Գիրք · 1/1", ""]
    for n in "ԲԳԴԵԶ":
        lines += [
            f"{n}. Վասն {n}։",
            "",
            "Տեքստ։",
            "Տեքստ։",
            "",
        ]
    got = contents(lines)
    assert [e["n"] for e in got[1:]] == list("ԲԳԴԵԶ")
    assert got[1]["title"] == "Վասն Բ։"


def test_contents_section_before_a_chapter_line():
    # Ուխտանէս: [Ա], ԳԼՈՒԽ Ա, then its subject: one
    # entry, with the subject as its title
    lines = [
        "Գիրք · 1/1",
        "",
        "[Ա]",
        "ԳԼՈՒԽ Ա",
        "Յաղագս լերանց:",
    ]
    lines += [
        "Տեքստ։",
        "[Բ]",
        "ԳԼՈՒԽ Բ",
        "Յաղագս ծովու:",
        "Տ։",
    ]
    got = contents(lines)
    assert [(e["n"], e["title"]) for e in got[1:]] == [
        ("Ա", "Յաղագս լերանց:"),
        ("Բ", "Յաղագս ծովու:"),
    ]


def test_contents_of_titles_alone():
    # Ներսէս Լամբրոնացի: a title alone between blank
    # lines, then the text; only in a long part
    lines = ["Գիրք · 1/1", ""]
    for n in range(4):
        lines += [
            f"Զի՞նչ է {n}",
            "",
            "Տեքստ։",
            "Տեքստ։",
            "",
        ]
    lines += ["Տեքստ։"] * 150
    got = contents(lines)
    assert [e["title"] for e in got[1:]] == [
        f"Զի՞նչ է {n}" for n in range(4)
    ]
    # a short part has none
    assert contents(lines[:22]) == []
    # nor has running text in [1], [2] sections
    assert contents(["[1]", ""] + lines) == contents(
        ["[1]"]
    )


def test_contents_of_florilegium():
    # Կոմիտաս Աղցեցի: the number starts again at 1 with
    # each author
    lines = ["Կնիք հաւատոյ · 2/4", ""]
    for k in range(8):
        lines += [
            f"1 * Երանելւոյն Հեղինակ {k}։",
            "2 Խօսք։",
            "3 Այլ խօսք։",
        ]
    got = contents(lines)
    assert got[0]["start"]
    assert len(got) == 9
    assert got[1]["title"] == "Երանելւոյն Հեղինակ 0։"
    assert contents(lines[:20]) == []
    # a plain "1 text" line is no heading when rare
    assert contents(["1 Մի բան։", "2 Այլ։"] * 3) == []


def test_contents_of_homilies():
    # Սեբերիանոս Եմեսացի: ՃԱՌ headings, the subject below
    lines = ["Ճառք · 2/3", ""]
    for n in ["ՀԻՆԳԵՐՈՐԴ", "ՎԵՑԵՐՈՐԴ", "ԵՒԹՆԵՐՈՐԴ"]:
        lines += [f"ՃԱՌ {n}", "", f"Խօսք {n}։", "Տեքստ։"]
    got = contents(lines)
    assert got[0]["start"]
    assert [e["title"] for e in got[1:]] == [
        "ՃԱՌ ՀԻՆԳԵՐՈՐԴ · Խօսք ՀԻՆԳԵՐՈՐԴ։",
        "ՃԱՌ ՎԵՑԵՐՈՐԴ · Խօսք ՎԵՑԵՐՈՐԴ։",
        "ՃԱՌ ԵՒԹՆԵՐՈՐԴ · Խօսք ԵՒԹՆԵՐՈՐԴ։",
    ]
    # fewer than three: none
    assert contents(lines[:10]) == []


def test_contents_of_dash_years():
    # Մատթէոս Ուռհայեցի: the year in the line, in letters
    # after a hyphen, the thousand left out
    lines = ["Պատմութիւն · 1/4", "", "[Մասն առաջին]", ""]
    for y in ["ՆԱ", "ՆԷ", "ՆԸ", "Նժ", "ՆժԸ"] * 2:
        lines.append(f"Եւ ի -{y} թուականին եղեւ սով։")
        lines.append("Յայնժամ գնաց զօրավարն։")
    got = contents(lines)
    assert got[0]["start"]
    assert [e["n"] for e in got[1:3]] == ["ՆԱ", "ՆԷ"]
    assert got[1]["title"] == "Եւ ի -ՆԱ թուականին եղեւ սով։"
    assert got[5]["n"] == "ՆԺԸ"
    assert len(got) == 11
    # fewer than ten years: none
    assert contents(lines[:22]) == []
    # a hyphen in a word is no year
    assert contents(["Ա -բան", "Բ-ՆԱ ձեռք"] * 8) == []


def test_dash_year():
    from nxgir_reader import dash_year

    # years: by a word of dating, a hundred first
    assert dash_year("Իսկ ի -ՆԱ թուականին եղեւ") == "ՆԱ"
    assert dash_year("Դարձեալ յամի -ՆժԲ եղեւ") == "ՆժԲ"
    assert dash_year("թուականութեանս Հայոց ՇԻ եւ") == "ՇԻ"
    assert dash_year("Հայոց թուականն էր ՈԳ։") == "ՈԳ"
    assert dash_year("Իսկ ի Ո թուականիս Հայոց") == "Ո"
    assert dash_year("ազգիս ի յամս -Շ, մատեան") == "Շ"
    # counts and days are no years
    assert (
        dash_year("եւ բեռնակիր ջորիս -Յ, բարձեալ") is None
    )
    assert dash_year("աղօթարարս. -ՃժԵ վանք եւ") is None
    assert dash_year("ի Սահմի ամսոյ -ԻԴ յաւուր") is None
    assert dash_year("թեմաբերդս -ՀԲ եւ գեւղս") is None
    # no hyphen, no era word: Smbat's "ի թուին Հայոց
    # ՆԻԴ" has its own rule
    assert dash_year("Իսկ ի թուին Հայոց ՆԻԴ եղեւ") is None
    assert dash_year("եւ եկեաց ամս ՉԺԵ եւ մեռաւ") is None
    # the translation
    assert (
        dash_year("Հայոց թվագրության ՆԱ թվականին սով")
        == "ՆԱ"
    )
    assert (
        dash_year("Հայոց թվագրությունը փոխվել էր ՇԽ-ի։")
        == "ՇԽ"
    )
    assert dash_year("Այդ թվականին սով եղավ") is None


def test_contents_of_dash_years_translated():
    # the translation of Մատթէոս Ուռհայեցի, one
    # sentence a line: the same lines as the Grabar
    g = ["Պատմութիւն · 1/4", "", "[Մասն առաջին]", ""]
    t = ["Պատմություն · 1/4", "", "[Մասն առաջին]", ""]
    for y in ["ՆԱ", "ՆԷ", "ՆԸ", "ՆԺ", "ՆԺԸ"] * 2:
        g += [f"Եւ ի -{y} թուականին եղեւ սով։", "Եւ գնաց։"]
        t += [
            f"Հայոց թվագրության {y} թվականին սով եղավ։",
            "Նա գնաց։",
        ]

    def keys(x):
        return [(e["line"], e.get("n")) for e in x]

    assert keys(contents(t)) == keys(contents(g))
    assert len(contents(t)) == 11


def test_contents_of_years():
    # Սմբատ Սպարապետ's chronicle: a paragraph per year,
    # "Ի թուին 413", "Իսկ ի թուականին Հայոց 410"
    lines = ["Տարեգիրք · 1/1", "", "Սկիզբն։", ""]
    for y in range(410, 420):
        lead = (
            "Իսկ ի թուականին Հայոց" if y % 2 else "Ի թուին"
        )
        lines += [f"{lead} {y} եղեւ շարժ։", "Տեքստ։", ""]
    # a year inside a paragraph is no entry
    lines[-1] = "Ի թուին 421 ոչ։"
    got = contents(lines)
    assert got[0]["start"]
    assert [e["n"] for e in got[1:]] == [
        str(y) for y in range(410, 420)
    ]
    assert got[1]["title"] == "Ի թուին 410 եղեւ շարժ։"
    # fewer than ten years: none
    assert contents(lines[:22]) == []
    # the translation: "413 թվականին", "Իսկ Հայոց 410
    # թվականին"
    mod = [
        x.replace("Իսկ ի թուականին Հայոց ", "Իսկ Հայոց ")
        .replace("Ի թուին ", "")
        .replace(" եղեւ", " թվականին եղավ")
        for x in lines
    ]
    assert [(e["line"], e["n"]) for e in contents(mod)] == [
        (e["line"], e["n"]) for e in got
    ]
    # nor in [1], [2] sections (Հեթում's chronicle)
    assert contents(["[1]", ""] + lines) == contents(
        ["[1]"]
    )

    # with the era, the year after Christ
    got = contents(lines, era=ERA_ARMENIAN)
    assert got[1]["year"]
    assert (got[1]["n"], got[1]["ad"]) == ("410", 961)


def test_contents_of_year_heads():
    # Digilib's Տարեգիրք: the year a heading of its
    # own between blank lines, "410", "642 - 643"
    # (a long part: TITLES_PART lines at least)
    def year(head, first):
        return [head, "", first] + ["Եւ եղեւ։"] * 18 + [""]

    lines = ["Տարեգիրք · 1/2", ""]
    for y in range(410, 419):
        lines += year(str(y), f"Ի թուին {y} շարժ։")
    lines += year("642 - 643", "Ի թուին ՈԽԲ։")
    got = contents(lines, era=ERA_ARMENIAN)
    years = [e for e in got if e.get("year")]
    assert len(years) == 10
    assert years[0]["n"] == "410"
    assert years[0]["ad"] == 961
    assert years[0]["title"] == "Ի թուին 410 շարժ։"
    assert years[-1]["n"] == "642 - 643"
    assert (years[-1]["ad"], years[-1]["ad_end"]) == (
        1193,
        1194,
    )
    # fewer than ten: left as titles
    few_years = lines[:156]
    assert len(contents(few_years)) > 1
    assert not any(
        e.get("year") for e in contents(few_years)
    )
    # the translations: "Թվական 410 (961)", "Year 410
    # (961)", read alike
    for word in ("Թվական", "Year"):
        mod = [
            f"{word} {x} (…)" if x[:1].isdigit() else x
            for x in lines
        ]
        assert [
            (e["line"], e["n"], e.get("ad"))
            for e in contents(mod, era=ERA_ARMENIAN)
        ] == [(e["line"], e["n"], e.get("ad")) for e in got]


def test_year_ad():
    # the Armenian era + 551, digits or letters
    assert year_ad("410", ERA_ARMENIAN) == 961
    assert year_ad("ՆԱ", ERA_ARMENIAN) == 952
    assert year_ad("ՇԽ", ERA_ARMENIAN) == 1091
    # letters out of order: a misprint, none
    assert year_ad("ԴՃԻ", ERA_ARMENIAN) is None
    assert year_ad("ՆՉ", ERA_ARMENIAN) is None
    # the Seleucid era (Edessa) - 311, before
    # Christ at 0 or less
    assert year_ad("513", ERA_SELEUCID) == 202
    assert year_ad("309", ERA_SELEUCID) == -2
    edessa = "grabar/anonymous-edessa/1-x/01.txt"
    assert era_of(edessa) == ERA_SELEUCID
    assert (
        era_of("grabar/smbat-sparapet/2-taregirk")
        == ERA_ARMENIAN
    )


def test_syriac_number():
    # units, tens, teens (the ܥ of ܫܒܥ starts ܥܣܪ
    # too), hundreds; marks and stops left out
    cases = {
        "ܚܕܐܼ.": 1,
        "ܥܣܪ̈ܝܢ": 20,
        "ܬܠܬܥܣܪ̈ܐ": 13,
        "ܫܒܥܣܪ̈ܐܼ.": 17,
        "ܐܪ̈ܒܥܣܪܐ": 14,
        "ܬܡܢܬܥܣܪ̈": 18,
        "ܡܐܬܝܢ": 200,
        "ܬܡܢܐܡܐܐ": 800,
        "ܐܪ̈ܒܥܡܐܐܼ.": 400,
        "ܒܐܝܪܚ": None,
        "ܬܡܢܐܝܬ": None,
    }
    for w, n in cases.items():
        assert syriac_number(w) == n, w


def test_syriac_year():
    assert syriac_year("ܒܫܢܬ ܡܐܐ ܘܬܡܢܝܢ ܫܪܝܘ ܡ̈ܠܟܐ") == 180
    assert (
        syriac_year("ܘܒܫܢܬ ܚܡܫܡܐܐ ܘܫܒܥܣܪ̈ܐܼ. ܒܢܐ ܐܒܓܪ") == 517
    )
    # the next word after ܘ: the month, no number
    assert (
        syriac_year("ܘܒܫܢܬ ܬܡܢܐܡܐܐ ܘܬܠܬܝܢ ܘܫܒܥ ܘܐܝܪܚ ܐܝܪ")
        == 837
    )
    # a misspelt number gives no year, not 600
    assert syriac_year("ܒܫܢܬ ܫܬܡܐܐ ܘܬܡܢܐܝܬ ܘܐܪ̈ܒܥ") is None
    # no year word, or a year under 100
    assert syriac_year("ܘܒܗܿ ܒܫܢܬܐܼ. ܢܦܼܩ") is None
    assert syriac_year("ܒܫܢܬ ܚܡܫ ܕܡܠܟܘܬܗ") is None


def test_contents_of_syriac_years():
    # the Chronicle of Edessa: a paragraph per year,
    # the year in words
    words = ["ܚܕܐ", "ܬܪ̈ܬܝܢ", "ܬܠܬ", "ܐܪ̈ܒܥ", "ܚܡܫ"]
    words += ["ܫܬ", "ܫܒܥ", "ܬܡܢܐ", "ܬܫܥ", "ܥܣܪ"]
    lines = ["ܬܫ̈ܥܝܬܐ · 1/1", ""]
    for w in words:
        lines += [f"ܒܫܢܬ ܫܬܡܐܐ ܘ{w}. ܗܘܐ.", "ܘܡܝܬ.", ""]
    got = contents(lines)
    assert got[0]["start"]
    assert [e["n"] for e in got[1:]] == [
        str(y) for y in range(601, 611)
    ]
    # fewer than ten: none
    assert contents(lines[:-3]) == []


def test_contents_of_critical_edition_translation():
    # the translation has Ա (Ա Բ) for Ա (Ա II): the
    # same entries as the Grabar
    # (a stray space before ) is in the source too)
    src = ["Ա (Ա)", "Ա. 1ա", "1 Տ։", "Բ (Ա II )", "Տ։"]
    out = ["Ա (Ա)", "Ա 1ա", "1 Տ։", "Բ (Ա Բ)", "Տ։"]
    a = contents(["Գիրք · 1/1", ""] + src)
    b = contents(["Գիրք · 1/1", ""] + out)
    assert [e["n"] for e in a] == [e["n"] for e in b]
    assert [e["line"] for e in a] == [e["line"] for e in b]


def question_lines(head):
    out = ["Հարցեր · 1/1", ""]
    for n in "ԱԲԳԴԵ":
        out += [head.format(n), "", f"Ք {n}", ""]
    return out


def numbers(lines):
    es = contents(lines)
    return [e["n"] for e in es if not e.get("start")]


def test_contents_of_questions():
    es = contents(question_lines("{} հարցումն ։"))
    assert es[0].get("start")
    assert es[1]["title"] == "Ք Ա"
    assert numbers(question_lines("{} հարցումն ։")) == list(
        "ԱԲԳԴԵ"
    )
    marked = question_lines("{} հարցումն ։")
    marked[6] = "/187b/ " + marked[6]
    assert len(numbers(marked)) == 5
    tr = question_lines("Հարց {}։")
    assert numbers(tr) == list("ԱԲԳԴԵ")
    few = ["Հարց Ա։", "", "Ք", "", "Հարց Բ։", "Ք"]
    assert contents(few) == []
