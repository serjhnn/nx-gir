"""Reading aloud: nxgir_tts.py and /api/tts."""

import nxgir_tts as tts
import nxgir_web as web
import pytest
from nxgir_web import ApiError


def test_spoken():
    s = tts.spoken
    assert s("Գլուխ · 2/24") == "Գլուխ"
    assert s("Երբ[1] լուսինը  երևում է") == (
        "Երբ լուսինը երևում է"
    )
    # nothing Armenian to read
    assert s("[1]") == ""
    assert s("12") == ""
    assert s("") == ""


@pytest.mark.skipif(not tts.ready(), reason="no piper-tts")
def test_tts_sentences():
    out = tts.tts(["Գլուխ · 1/2", "[1]", "Ես եմ։ Դու ես։"])
    assert out["voice"] == tts.VOICE
    lines = [x[0] for x in out["s"]]
    # the title, then two sentences of line 2
    assert lines == [0, 2, 2]
    assert all(x[1] for x in out["s"])


def test_api_only_translations():
    with pytest.raises(ApiError) as e:
        web.read_aloud(None, "grabar/x/1.txt")
    assert e.value.status == 400
