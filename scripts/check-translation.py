#!/usr/bin/env python3
"""Check a translation against its Grabar
(TRANSLATION_GUIDE.md, the check):

    scripts/check-translation.py GRABAR TRANSLATION

TRANSLATION may be a part not yet finished, or the
chunks joined so far. Its language comes from its
folder (english/ is English, else Modern Armenian),
or from --lang en|hy. Prints each check, then OK or
the problems; exits 1 when there are any. The
checks are in nxgir_check.py.
"""

import argparse
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

import nxgir_check as nc  # noqa: E402


def main(argv=None):
    p = argparse.ArgumentParser(
        description="Check a translation."
    )
    p.add_argument("grabar")
    p.add_argument("translation")
    p.add_argument("--lang", choices=("en", "hy"))
    a = p.parse_args(argv)
    lang = a.lang or nc.lang_of(a.translation)
    result = nc.check(
        nc.read_lines(a.grabar),
        nc.read_lines(a.translation),
        lang,
    )
    print("\n".join(nc.report(result)))
    return 0 if nc.ok(result) else 1


if __name__ == "__main__":
    sys.exit(main())
