#!/bin/sh
# Build the Android app, app/nxgir.apk (README.md):
# the site from scripts/build-site.py in a WebView.
#   ANDROID_HOME=~/android-sdk app/build.sh
# With NXGIR_KEYSTORE (and its NXGIR_KEYSTORE_PASSWORD,
# NXGIR_KEY_ALIAS, NXGIR_KEY_PASSWORD) a release signed
# with that key, else a test (debug) build. The version
# is NXGIR_VERSION (1.2) and NXGIR_BUILD_NUMBER.
set -e
: "${ANDROID_HOME:?the Android SDK (README.md)}"
export ANDROID_HOME
if [ -n "${NXGIR_KEYSTORE:-}" ]; then
    NXGIR_KEYSTORE=$(realpath "$NXGIR_KEYSTORE")
    export NXGIR_KEYSTORE
    kind=release task=assembleRelease
else
    kind=debug task=assembleDebug
fi
cd "$(dirname "$0")"
# the site into ../site, its app copy into www/
python3 ../scripts/build-site.py --app www ../site
npm ci --no-audit --no-fund
npx cap sync android
# Maven Central may answer "too many requests":
# one download at a time
(cd android && ./gradlew "$task" -q --max-workers=1)
cp "android/app/build/outputs/apk/$kind/app-$kind.apk" \
    nxgir.apk
ls -l nxgir.apk
