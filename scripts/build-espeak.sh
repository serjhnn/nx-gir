#!/bin/sh
# Build eSpeak NG for the browser, with only the
# Armenian data, into web/vendor/espeak/
# (notes/tts.md). Its sounds must be the ones
# piper-tts makes in Python (tests/test_tts.py), so
# it is the commit piper-tts pins, with the data of
# the installed piper-tts.
#
#   pip install piper-tts
#   sh scripts/build-espeak.sh [work dir]
#
# Needs git, cmake, make and about 1.5 GB for
# Emscripten (fetched into the work dir).
set -eu

ROOT=$(cd "$(dirname "$0")/.." && pwd)
WORK=${1:-${TMPDIR:-/tmp}/nxgir-espeak}
EMSDK_VER=4.0.10
# piper1-gpl's CMakeLists.txt, 2026-04-06
ESPEAK=724808c5a83f9ef95fdd0db886ba7ba537ff224a
OUT=$ROOT/web/vendor/espeak
DATA=$(python3 -c "import piper_tts, os;
print(os.path.join(os.path.dirname(
    piper_tts.__file__), 'espeak-ng-data'))")

mkdir -p "$WORK"
cd "$WORK"
if [ ! -d emsdk ]; then
    git clone -q --depth 1 \
        https://github.com/emscripten-core/emsdk.git
fi
./emsdk/emsdk install "$EMSDK_VER"
./emsdk/emsdk activate "$EMSDK_VER" >/dev/null
PATH=$WORK/emsdk/upstream/emscripten:$PATH

if [ ! -d espeak-ng ]; then
    git init -q espeak-ng
    git -C espeak-ng fetch -q --depth 1 \
        https://github.com/espeak-ng/espeak-ng.git \
        "$ESPEAK"
    git -C espeak-ng checkout -q FETCH_HEAD
    # Emscripten's wchar.h declares iswalnum() and
    # the rest: read it before they are renamed
    sed -i \
        's|^#include <ucd/ucd.h>$|#include <wchar.h>\n&|' \
        espeak-ng/src/include/compat/wctype.h
fi

emcmake cmake -S espeak-ng -B build \
    -DCMAKE_BUILD_TYPE=Release \
    -DUSE_MBROLA=OFF -DUSE_LIBSONIC=OFF \
    -DUSE_LIBPCAUDIO=OFF -DUSE_KLATT=OFF \
    -DUSE_SPEECHPLAYER=OFF -DUSE_ASYNC=OFF \
    -DENABLE_TESTS=OFF -DCOMPILE_INTONATIONS=OFF \
    -DESPEAK_BUILD_MANPAGES=OFF \
    -DESPEAK_COMPAT=OFF >/dev/null
make -C build -j4 espeak-ng >/dev/null

# the Armenian data only
rm -rf data
mkdir -p data/lang/ine
for f in hy_dict phontab phonindex phondata \
    intonations; do
    cp "$DATA/$f" data/
done
cp "$DATA/lang/ine/hy" data/lang/ine/

mkdir -p "$OUT"
emcc -Oz "$ROOT/scripts/espeak/nxgir_espeak.c" \
    -I espeak-ng/src/include \
    build/src/libespeak-ng/libespeak-ng.a \
    build/src/ucd-tools/libucd.a \
    -o "$OUT/espeak.js" \
    -sMODULARIZE=1 -sEXPORT_NAME=createEspeak \
    -sENVIRONMENT=web,worker,node \
    -sALLOW_MEMORY_GROWTH=1 \
    -sEXPORTED_FUNCTIONS=_nx_init,_nx_phonemes \
    -sEXPORTED_RUNTIME_METHODS=ccall \
    --embed-file data@/espeak-ng-data
ls -l "$OUT"
