#!/bin/sh
# Build the Android app, app/nxgir.apk (README.md):
# the site from scripts/build-site.py in a WebView.
#   ANDROID_HOME=~/android-sdk app/build.sh
set -e
cd "$(dirname "$0")"
: "${ANDROID_HOME:?the Android SDK (README.md)}"
export ANDROID_HOME
# the site into ../site, its app copy into www/
python3 ../scripts/build-site.py --app www ../site
npm ci --no-audit --no-fund
npx cap sync android
cd android
# Maven Central may answer "too many requests":
# one download at a time
./gradlew assembleDebug -q --max-workers=1
cd ..
cp android/app/build/outputs/apk/debug/app-debug.apk \
    nxgir.apk
ls -l nxgir.apk
