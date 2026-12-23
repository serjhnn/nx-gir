"""The Google Play listing (app/store/README.md):
each language has a title, a short and a full
description, within Play's lengths, and no sacred
word (CLAUDE.md, Examples)."""

import re
from pathlib import Path

import pytest

STORE = Path(__file__).resolve().parent.parent / "app/store"

# Play's limits, in characters
LIMITS = {
    "Title": 30,
    "Short description": 80,
    "Full description": 4000,
}

SACRED = (
    "God",
    "Jesus",
    "Christ",
    "Lord",
    "holy",
    "Israel",
    "Jerusalem",
    "Աստուած",
    "Աստված",
    "Քրիստոս",
    "Յիսուս",
    "Հիսուս",
    "Бог",
    "Христ",
    "Иисус",
    "Господ",
    "свят",
)


def parts(lang):
    text = (STORE / f"{lang}.md").read_text("utf-8")
    found = re.split(r"^## (.+)\n", text, flags=re.M)
    return {
        found[i]: found[i + 1].strip()
        for i in range(1, len(found), 2)
    }


@pytest.mark.parametrize("lang", ["hy", "en", "ru"])
def test_listing(lang):
    got = parts(lang)
    assert list(got) == list(LIMITS)
    for name, most in LIMITS.items():
        assert 0 < len(got[name]) <= most, name
    words = " ".join(got.values())
    for word in SACRED:
        assert word.lower() not in words.lower(), word
