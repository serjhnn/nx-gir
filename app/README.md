# The Android app

The published site (`scripts/build-site.py`) in an
Android app, made with [Capacitor](https://capacitorjs.com)
7: a WebView that shows the files of `www/` as the
site. All books come with the app, so it reads with
no network. It is a test build for now (debug, not
signed for the Play Store).

## What is here

- `capacitor.config.json`: the app's id
  (`am.nxgir.app`), name and web folder
- `package.json`: Capacitor, pinned
- `build.sh`: builds the app, `nxgir.apk`
- `icons.py`: draws the launcher icons and start
  screens from `web/icon-512.png` and
  `web/icon-maskable-512.png`; run it after the
  logo changes
- `android/`: the Android project, made by
  `npx cap add android` and then changed by hand
  (below). Not in git: its build folders and
  `app/src/main/assets/public/` (the copy of
  `www/`)
- `www/` (not in git): the site for the app,
  written by `build-site.py --app www`
  (`app_copy()`): what `nxgir-site.zip` holds, the
  pages for search engines, the visit counter and
  the service worker left out

## Changed by hand in `android/`

- `MainActivity.java`: the Back button goes to the
  page before, as in a browser (the pages use
  `pushState`); on the first page it leaves the
  app. Without it Back closes the app on any page
- `AndroidManifest.xml` and `res/xml/`
  (`backup_rules.xml`, `data_extraction_rules.xml`):
  Android's Auto Backup copies what the pages keep
  in the WebView (localStorage and IndexedDB:
  bookmarks, notes, where you stopped, settings) to
  the user's own Google Drive, and to a new phone.
  No sign-in and no code of ours: Android does it
  about once a day, on Wi-Fi and charging, when the
  user has backup on. The books are not backed up,
  they come with the app. The limit is 25 MB an app
- the icons and start screens (`icons.py`)

## Build

Needs Node 22, Java 21 and the Android SDK
(command-line tools, `platforms;android-35`,
`build-tools;35.0.0`, `platform-tools`):

```sh
ANDROID_HOME=~/android-sdk app/build.sh
```

It builds the site into `site/` and its copy into
`app/www/` (about a minute and a half), syncs it
into `android/` and runs Gradle; the app is
`app/nxgir.apk`, about 90 MB. The first Gradle run
downloads a lot; Maven Central may answer "429 Too
Many Requests", then run it again.

To install it, copy the file to the phone and open
it (allow installing apps from that source).

## Test the backup

On a phone with the app (USB debugging on):

```sh
adb shell bmgr backupnow am.nxgir.app
adb uninstall am.nxgir.app
adb install app/nxgir.apk  # notes come back
```

## Not done yet

- a release build for the Play Store: a signing
  key (kept by the owner, never in git), the
  version in `android/app/build.gradle`, the store
  listing and a privacy page
- smaller: the app has every book; it could
  download them from nxgir.am instead. The plan
  and the to-do list: `notes/app.md`
