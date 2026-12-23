"""Fine-tune Tesseract's LSTM on line samples.

Steps: write_samples (line PNG, text, box file), then
make_lstmf (Tesseract's own training format), then
fine_tune (lstmtraining, continuing from the base model)
and finalize (a .traineddata to use with -l).
"""

import subprocess
from pathlib import Path

LIST = "lstmf.txt"


def fold(page, first=26, block=5, every=4):
    """True if the page is held out for testing.

    Whole blocks of pages are held out, not single
    pages, so a test page has no neighbour in training.
    """
    return ((page - first) // block) % every == every - 1


def half(page, first=26, block=5, every=4):
    """`dev` or `test` for a held-out page, else None.

    The held-out blocks are split in two: the first half
    is for choosing settings (post-correction), the second
    for the numbers reported, so the settings are never
    chosen on the pages they are scored on.
    """
    if not fold(page, first, block, every):
        return None
    n = (page - first) // block // every
    return "dev" if n < 3 else "test"


def write_sample(folder, name, img, text):
    folder = Path(folder)
    folder.mkdir(parents=True, exist_ok=True)
    img.save(folder / f"{name}.png")
    (folder / f"{name}.gt.txt").write_text(
        text + "\n", encoding="utf8"
    )
    w, h = img.size
    box = (
        f"WordStr 0 0 {w} {h} 0 #{text}\n\t 0 0 {w} {h} 0\n"
    )
    (folder / f"{name}.box").write_text(
        box, encoding="utf8"
    )


def make_lstmf(folder, tessdata, lang="hye"):
    """Make name.lstmf for every sample; write the list."""
    folder = Path(folder)
    done = []
    for png in sorted(folder.glob("*.png")):
        base = png.with_suffix("")
        out = Path(f"{base}.lstmf")
        if not out.exists():
            subprocess.run(
                [
                    "tesseract",
                    str(png),
                    str(base),
                    "--tessdata-dir",
                    str(tessdata),
                    "-l",
                    lang,
                    "--psm",
                    "13",
                    "lstm.train",
                ],
                check=True,
                capture_output=True,
            )
        if out.exists():
            done.append(str(out))
    (folder / LIST).write_text("\n".join(done) + "\n")
    return len(done)


def extract_lstm(traineddata, out):
    subprocess.run(
        [
            "combine_tessdata",
            "-e",
            str(traineddata),
            str(out),
        ],
        check=True,
        capture_output=True,
    )


def _run(cmd):
    subprocess.run(cmd, check=True, capture_output=True)


def add_chars(base, chars, work, lang="ext"):
    """A starter .traineddata: base's letters + chars.

    Tesseract learns a new character (the abbreviation
    mark ՟) only from a model whose unicharset has it:
    the base's unicharset is extended, and its
    punctuation and number lists are kept. Its word
    list is not: no word in it has the new letter, so
    it would keep the model from reading one (on
    Ոսկեփորիկ: 35% of the marks found with it, 71%
    without; the letters 0.3 points better with it).
    """
    work = Path(work)
    out = work / lang
    out.mkdir(parents=True, exist_ok=True)
    old = work / "base."
    _run(["combine_tessdata", "-u", str(base), str(old)])
    uni = f"{old}lstm-unicharset"
    lists = {}
    for part, flag in (
        ("punc", "--puncs"),
        ("number", "--numbers"),
    ):
        dawg = Path(f"{old}lstm-{part}-dawg")
        if dawg.exists():
            txt = work / f"{part}.txt"
            _run(
                ["dawg2wordlist", uni, str(dawg), str(txt)]
            )
            lists[flag] = txt
    add = work / "add.txt"
    add.write_text(" ".join(chars) + "\n", encoding="utf8")
    extra = work / "add.unicharset"
    _run(
        [
            "unicharset_extractor",
            "--output_unicharset",
            str(extra),
            "--norm_mode",
            "2",
            str(add),
        ]
    )
    merged = work / "merged.unicharset"
    _run(
        ["merge_unicharsets", uni, str(extra), str(merged)]
    )
    # combine_lang_model wants a radical table (for Han
    # only): one line is enough for other scripts
    script = work / "script"
    script.mkdir(exist_ok=True)
    (script / "radical-stroke.txt").write_text(
        "3400\t3.2\n"
    )
    cmd = [
        "combine_lang_model",
        "--input_unicharset",
        str(merged),
        "--script_dir",
        str(script),
        "--output_dir",
        str(work),
        "--lang",
        lang,
        "--pass_through_recoder",
    ]
    for flag, txt in lists.items():
        cmd += [flag, str(txt)]
    _run(cmd)
    return out / f"{lang}.traineddata"


def fine_tune(
    base,
    lstm,
    train_dir,
    eval_dir,
    work,
    steps,
    rate=0.0002,
    old=None,
):
    """Run lstmtraining; returns the checkpoint prefix.

    With old (the model lstm comes from), base is a
    starter with more letters (add_chars).
    """
    work = Path(work)
    work.mkdir(parents=True, exist_ok=True)
    prefix = work / "model"
    cmd = [
        "lstmtraining",
        "--model_output",
        str(prefix),
        "--continue_from",
        str(lstm),
        "--traineddata",
        str(base),
        "--train_listfile",
        str(Path(train_dir) / LIST),
        "--eval_listfile",
        str(Path(eval_dir) / LIST),
        "--max_iterations",
        str(steps),
        "--learning_rate",
        str(rate),
    ]
    if old:
        cmd += ["--old_traineddata", str(old)]
    log = work / "train.log"
    with open(log, "w") as fh:
        subprocess.run(
            cmd, check=True, stdout=fh, stderr=fh
        )
    return prefix


def finalize(prefix, base, out):
    """Best checkpoint -> a .traineddata file."""
    subprocess.run(
        [
            "lstmtraining",
            "--stop_training",
            "--continue_from",
            f"{prefix}_checkpoint",
            "--traineddata",
            str(base),
            "--model_output",
            str(out),
        ],
        check=True,
        capture_output=True,
    )
