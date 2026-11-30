"""Scores out.json of run.js (README.md).

similar kinds: where the target line is in the list.
phrase3 and all3: is the list exactly the lines found
by reading the files (the cases that were cut, had a
word one edit away, or only common words are skipped).
"""

import collections
import json

out = json.load(open("out.json"))
twins = json.load(open("twins.json"))
by = collections.defaultdict(list)
for c in out:
    by[c["kind"]].append(c)
bad = []
for kind, cs in by.items():
    if kind in ("phrase3", "all3"):
        ok = skip = 0
        for c in cs:
            r = c["res"]
            if "err" in r:
                bad.append((kind, c["q"], r["err"]))
                continue
            if (
                r["cut"]
                or r["near"]
                or r["n"] > 400
                or c.get("allcommon")
            ):
                skip += 1
                continue
            if set(r["lines"]) == set(c["truth"]):
                ok += 1
            else:
                bad.append((kind, c["q"], "differs"))
        total = len(cs) - skip
        print(
            f"{kind}: exact {ok}/{total} (skipped {skip})"
        )
        continue
    ranks = []
    for c in cs:
        r = c["res"]
        if "err" in r:
            bad.append((kind, c["q"], r["err"]))
            ranks.append(None)
            continue
        want = set(twins[c["target"]])
        rk = next(
            (
                i
                for i, x in enumerate(r["lines"])
                if x in want
            ),
            None,
        )
        ranks.append(rk)
        if rk is None or rk > 19:
            bad.append((kind, c["q"][:70], "rank", rk))

    def top(k):
        return sum(
            1 for x in ranks if x is not None and x < k
        )

    n = len(ranks)
    listed = sum(1 for x in ranks if x is not None)
    print(
        f"{kind:14} top1 {top(1)}/{n}  top5 {top(5)}  "
        f"top20 {top(20)}  in list {listed}"
    )
print(len(bad), "problem cases; the first ones:")
for b in bad[:30]:
    print(b)
