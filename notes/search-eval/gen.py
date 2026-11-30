"""Cases for the search evaluation (README.md).

Run in a work folder that has parts.json, the answer
of /api/search-parts of a running `nxgir web`:

    python3 gen.py /path/to/nx-gir [seed]

Writes cases.json and twins.json there.
"""

import json
import random
import sys
from pathlib import Path

root = Path(sys.argv[1])
sys.path.insert(0, str(root / "scripts"))

import nxgir_search as srch  # noqa: E402
from nxgir_reader import WORD_RE  # noqa: E402

random.seed(int(sys.argv[2]) if len(sys.argv) > 2 else 7)
parts = json.load(open("parts.json"))["parts"]
names = [p[0] for p in parts]
toks, raw = {}, {}
for i, n in enumerate(names):
    text = (root / "books" / n).read_text("utf-8")
    for ln, line in enumerate(text.splitlines(), 1):
        w = WORD_RE.findall(line)
        if w:
            toks[f"{i}:{ln}"] = [srch.loose(x) for x in w]
            raw[f"{i}:{ln}"] = w


def grabar(k):
    return names[int(k.split(":")[0])].startswith("grabar/")


pool = [k for k in toks if grabar(k) and len(toks[k]) >= 12]
sample = random.sample(pool, 120)
vocab = [
    w for k in random.sample(pool, 300) for w in raw[k]
]


def typo(w):
    if len(w) < 5:
        return w
    i = random.randrange(1, len(w) - 1)
    return w[:i] + w[i + 1 :]


cases = []
for k in sample:
    w = raw[k]
    s = random.randrange(0, len(w) - 10)

    def add(kind, ws, **more):
        q = " ".join(ws)
        cases.append(dict(kind=kind, target=k, q=q, **more))

    add("3w", w[s : s + 3])
    add("6w", w[s : s + 6])
    x = w[s : s + 10]
    x[random.randrange(10)] = random.choice(vocab)
    add("10w-1changed", x)
    x = w[s : s + 6]
    j = random.randrange(6)
    x[j] = typo(x[j])
    add("6w-typo", x)
    x = w[s : s + 5]
    random.shuffle(x)
    add("5w-shuffled", x)
    x = w[s : s + 8]
    del x[random.randrange(8)]
    del x[random.randrange(7)]
    add("8w-2missing", x)
    three = w[s : s + 3]
    key = [srch.loose(a) for a in three]
    add(
        "phrase3", ['"' + " ".join(three) + '"'], phrase=key
    )
    add("all3", three, words=key)

# a word in more lines than COMMON is too common
cnt = {}
for t in toks.values():
    for w in set(t):
        cnt[w] = cnt.get(w, 0) + 1
common = {w for w, n in cnt.items() if n > srch.COMMON}


def searched(k):
    return names[int(k.split(":")[0])].startswith(
        ("grabar/", "ashkharhabar/")
    )


# the lines a phrase or all the words should find
for c in cases:
    if c["kind"] == "phrase3":
        p = c["phrase"]
        c["truth"] = [
            k
            for k, t in toks.items()
            if searched(k)
            and any(
                t[i : i + 3] == p for i in range(len(t) - 2)
            )
        ]
    if c["kind"] == "all3":
        ws = set(c["words"]) - common
        c["allcommon"] = not ws
        c["truth"] = [
            k for k, t in toks.items() if ws <= set(t)
        ]

json.dump(
    dict(cases=cases),
    open("cases.json", "w"),
    ensure_ascii=False,
)
# the same line in another edition counts as the target
by = {}
for k, t in toks.items():
    by.setdefault(" ".join(t), []).append(k)
twins = {k: by[" ".join(toks[k])] for k in sample}
json.dump(twins, open("twins.json", "w"))
print(len(cases), "cases")
