#!/usr/bin/env python3
"""web/zones.tsv: each time zone (IANA) and its
country, for the visit counter's countries
(/visits-firebase, js/visits-fb.js): a browser
tells its time zone, not its country.

From the copies in sources/tz/ (the tz database):
zone.tab, a zone and its country, and links.txt,
the old and other names of a zone ("L zone name",
the L lines of tzdata.zi). Run again after a new
copy:

    python3 scripts/make-zones.py
"""

from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TZ = ROOT / "sources" / "tz"
OUT = ROOT / "web" / "zones.tsv"


def zones(tab, links):
    """{zone: country code} from the text of
    zone.tab and of links.txt."""
    out = {}
    for line in tab.splitlines():
        if not line or line.startswith("#"):
            continue
        cc, _, zone = line.split("\t")[:3]
        out[zone] = cc
    for line in links.splitlines():
        parts = line.split()
        if len(parts) == 3 and parts[0] == "L":
            _, zone, name = parts
            if zone in out and name not in out:
                out[name] = out[zone]
    return out


def text():
    """The text of web/zones.tsv."""
    z = zones(
        (TZ / "zone.tab").read_text("utf-8"),
        (TZ / "links.txt").read_text("utf-8"),
    )
    return "".join(
        f"{k}\t{v}\n" for k, v in sorted(z.items())
    )


def main():
    OUT.write_text(text(), encoding="utf-8")
    print(OUT, len(text().splitlines()), "zones")


if __name__ == "__main__":
    main()
