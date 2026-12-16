#!/usr/bin/env python3
"""Fetch what reading aloud needs into web/tts/
(not in git): the Armenian voice of Piper and
ONNX Runtime Web, which runs it in the browser
(web/tts-worker.js). Each file is checked by its
SHA-256; a file already there and right is kept.

    python3 scripts/fetch-tts.py

notes/tts.md has the plan; the voice's license is
in web/tts/VOICE.md once fetched.
"""

import hashlib
import io
import sys
import tarfile
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "web" / "tts"

HF = (
    "https://huggingface.co/rhasspy/piper-voices/"
    "resolve/787e2bde51f316fdd6727dbe37b765f37c766413"
    "/hy/hy_AM/gor/medium/"
)
VOICE = "hy_AM-gor-medium"
NPM = (
    "https://registry.npmjs.org/onnxruntime-web/-/"
    "onnxruntime-web-1.22.0.tgz"
)
NPM_SHA = (
    "e293551f9d36d003e293d0f2937fee7b"
    "3dfdcef76d71d1449b55e2d4157c7aea"
)
# name in web/tts/: (where, SHA-256); where is a URL
# or a path in the npm package
FILES = {
    VOICE + ".onnx": (
        HF + VOICE + ".onnx",
        "1c91fc33fecbbfc6b7921f9d11fd7487"
        "a859053a3a1987147f5c361155b89e7c",
    ),
    VOICE + ".onnx.json": (
        HF + VOICE + ".onnx.json",
        "01a8458d4ff226fac1b7dc7b1f619851"
        "fdbc8a9bd09d6a604e65e304c9600c2e",
    ),
    "VOICE.md": (HF + "MODEL_CARD", None),
    "ort.wasm.min.js": (
        "package/dist/ort.wasm.min.js",
        "65e09376df69107e881b5c34d2d37aed"
        "333a366b6d941073ec518168e269b87d",
    ),
    "ort-wasm-simd-threaded.mjs": (
        "package/dist/ort-wasm-simd-threaded.mjs",
        "30dd851d9c00622940500f71ddd2ff88"
        "20c5cb65270816080175b958705385a8",
    ),
    "ort-wasm-simd-threaded.wasm": (
        "package/dist/ort-wasm-simd-threaded.wasm",
        "71aef04959c5c1b6de461b6538e2058e"
        "306610034a85aad2742d0c7fd4533fe4",
    ),
}


def sha(data):
    return hashlib.sha256(data).hexdigest()


def get(url):
    print("fetching", url.split("/")[-1], flush=True)
    with urllib.request.urlopen(url) as r:
        return r.read()


def check(name, data, want):
    if want and sha(data) != want:
        sys.exit(f"{name}: wrong SHA-256, not saved")


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    package = None
    for name, (where, want) in FILES.items():
        path = OUT / name
        if path.exists() and (
            not want or sha(path.read_bytes()) == want
        ):
            continue
        if where.startswith("https://"):
            data = get(where)
        else:
            if package is None:
                tgz = get(NPM)
                check("onnxruntime-web", tgz, NPM_SHA)
                package = tarfile.open(
                    fileobj=io.BytesIO(tgz)
                )
            data = package.extractfile(where).read()
        check(name, data, want)
        path.write_bytes(data)
        print("saved", path.relative_to(ROOT))
    print("web/tts/ is ready")


if __name__ == "__main__":
    main()
