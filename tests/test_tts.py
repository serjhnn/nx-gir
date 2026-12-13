"""Reading aloud: the browser's eSpeak
(web/tts-phonemes.js, web/vendor/espeak/) gives
what piper-tts gives (nxgir_tts.py)."""

import json
from pathlib import Path

import nxgir_tts as tts
import pytest
from conftest import node

ROOT = Path(__file__).resolve().parent.parent
WEB = ROOT / "web"
BOOKS = ROOT / "books" / "ashkharhabar"

# in Node: ttsSpoken() of each line, and the
# sentences of each spoken line by the WebAssembly
# eSpeak
RUN = """
const fs = require("fs");
const web = process.argv[1];
const create = require(web + "/vendor/espeak/espeak.js");
const p = require(web + "/tts-phonemes.js");
const lines = JSON.parse(fs.readFileSync(0, "utf8"));
p.ttsEspeak(create, web + "/vendor/espeak/").then((m) => {
  const out = lines.map((l) => {
    const t = p.ttsSpoken(l);
    return [t, t ? p.ttsSentences(m, t) : []];
  });
  console.log(JSON.stringify(out));
});
"""


def browser(lines):
    return json.loads(node(RUN, lines, str(WEB)))


def test_spoken():
    s = tts.spoken
    assert s("Գլուխ · 2/24") == "Գլուխ"
    assert s("Երբ[1] լուսինը  երևում է") == (
        "Երբ լուսինը երևում է"
    )
    # a reference is not read; other words in
    # brackets are
    assert s("ասաց [Եզեկ. Գ 17]։ Եվ") == "ասաց։ Եվ"
    assert s("[Ա Կոր. Զ 1] Եվ [Բ Տիմ. Դ 3-4]") == ("Եվ")
    assert s("[ովքեր դատում են ինձ]") == (
        "[ովքեր դատում են ինձ]"
    )
    # nothing Armenian to read
    assert s("[1]") == ""
    assert s("12") == ""
    assert s("") == ""


def sample(step):
    """Every step-th line of every Ashkharhabar
    book."""
    out = []
    for f in sorted(BOOKS.rglob("*")):
        if f.suffix not in (".txt", ".md"):
            continue
        lines = f.read_text("utf-8").splitlines()
        out.extend(lines[::step])
    return out


def test_spoken_in_js():
    lines = sample(40) + [
        "Գլուխ · 2/24",
        "Երբ[1] լուսինը  երևում է",
        "ասաց [Եզեկ. Գ 17]։ Եվ",
        "[Ա Կոր. Զ 1] Եվ [Բ Տիմ. Դ 3-4]",
        "[1]",
        "12",
    ]
    got = [t for t, _ in browser(lines)]
    assert got == [tts.spoken(x) for x in lines]


@pytest.mark.skipif(not tts.ready(), reason="no piper-tts")
def test_sentences_in_js():
    lines = [x for x in sample(15) if tts.spoken(x)]
    got = browser(lines)
    bad = [
        x
        for x, (t, s) in zip(lines, got)
        if s != [p for p in tts.sentences(t) if p]
    ]
    assert len(lines) > 1000
    assert not bad, bad[:3]


@pytest.mark.skipif(not tts.ready(), reason="no piper-tts")
def test_tts_sentences():
    out = tts.tts(["Գլուխ · 1/2", "[1]", "Ես եմ։ Դու ես։"])
    assert out["voice"] == tts.VOICE
    lines = [x[0] for x in out["s"]]
    # the title, then two sentences of line 2
    assert lines == [0, 2, 2]
    assert all(x[1] for x in out["s"])
