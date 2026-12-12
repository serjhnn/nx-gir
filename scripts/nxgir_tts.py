"""Reading aloud (notes/tts.md): the Ashkharhabar
text of a part as the sounds Piper's Armenian voice
reads (eSpeak NG's phonemes), sentence by sentence.
The browser turns them into sound with the voice
itself (web/tts-worker.js), so it needs no eSpeak.

The phonemes are made here with piper-tts
(pip install piper-tts); without it there is no
reading aloud, and tts() says so.
"""

import re
import threading

# the voice the phonemes are for (web/tts/, fetched
# by scripts/fetch-tts.py)
VOICE = "hy_AM-gor-medium"
ESPEAK = "hy"
# only the translations are read: the voice does not
# know Grabar
SHELF = "ashkharhabar/"
# " · 2/24" at the end of a part's first line
PART_TAIL = re.compile(r"\s*·\s*\d+/\d+\s*$")
# a note mark, [1] or [12a]
NOTE = re.compile(r"\[[^\]]{0,6}\]")
ARMENIAN = re.compile(r"[Ա-և]")

_lock = threading.Lock()
_espeak = None


def ready():
    """True when piper-tts is installed."""
    try:
        import piper_tts.phonemize_espeak  # noqa: F401
    except ImportError:
        return False
    return True


def phonemizer():
    """eSpeak NG, started once."""
    global _espeak
    if _espeak is None:
        from piper_tts.phonemize_espeak import (
            EspeakPhonemizer,
        )

        _espeak = EspeakPhonemizer()
    return _espeak


def spoken(line):
    """What of a line is read: no note marks, no
    "· n/N" of a part's title; "" for a line with no
    Armenian word (a number, a mark)."""
    text = NOTE.sub("", PART_TAIL.sub("", line))
    text = " ".join(text.split())
    return text if ARMENIAN.search(text) else ""


def sentences(text):
    """The phonemes of each sentence of a text, as
    strings (one character a phoneme, NFD)."""
    with _lock:
        out = phonemizer().phonemize(ESPEAK, text)
    return ["".join(s).strip() for s in out]


def tts(lines):
    """{voice, s}: s is [line, phonemes] for every
    sentence read, in order (line counts from 0)."""
    s = []
    for i, line in enumerate(lines):
        text = spoken(line)
        if not text:
            continue
        s.extend([i, p] for p in sentences(text) if p)
    return {"voice": VOICE, "s": s}
