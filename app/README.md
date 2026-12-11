# The Android app

The published site (`scripts/build-site.py`) in an
Android app, made with [Capacitor](https://capacitorjs.com)
7: a WebView that shows the files of `www/` as the
site. All books come with the app, so it reads with
no network. GitHub builds it
(`.github/workflows/app.yml`, below).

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

- `MainActivity.java`, the screen's edges: the app
  draws under the status bar and the gesture bar
  (edge to edge, on every Android), so the paper
  runs to the top of the screen. It gives the page
  their heights as `--app-top` and `--app-bottom`
  (CSS pixels), which `style.css` takes as
  `--safe-top` and `--safe-bottom` (on a browser,
  `env(safe-area-inset-*)`, e.g. an iPhone's notch):
  the page starts below the status bar, the bars
  that stay in view stick below it, and a strip of
  the page's color (`body::before`) covers the text
  scrolled under it. A script it runs in the page
  tells it the page's color when the theme or paper
  changes (`page()`): the status bar's icons are
  dark on a light page, light on a dark one. The
  keyboard and a camera cutout at a side shrink the
  page instead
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
(command-line tools, `platforms;android-36`,
`build-tools;36.0.0`, `platform-tools`):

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

With `NXGIR_KEYSTORE` and its passwords (see the
head of `build.sh`) it is a release signed with that
key; `NXGIR_VERSION` and `NXGIR_BUILD_NUMBER` give
its version.

## Built on GitHub

`.github/workflows/app.yml` runs `build.sh`:

- **A version**: push a tag `app-v<version>`

  ```sh
  git tag app-v1.0 && git push origin app-v1.0
  ```

  GitHub builds the app signed with the release key
  and puts it on the Releases page as
  `nxgir-1.0.apk`. Without the key it fails.
- **A test build**: Actions, app, Run workflow. The
  APK is kept with the run for 30 days (Artifacts,
  a zip). Signed with the release key when there is
  one, else a debug build.

The build number (Android's `versionCode`) is the
run's number, so each build is newer than the one
before.

### The release key

Android installs a new version over the old one
(keeping the notes) only when both are signed with
the same key. So the key is made once and kept: if
it is lost, users must remove the app, and its
notes, to install the next one. Keep a copy out of
GitHub too. Never put it in git.

Make it once (Java's `keytool`; on Termux
`pkg install openjdk-21`):

```sh
keytool -genkeypair -keystore nxgir.jks \
  -alias nxgir -keyalg RSA -keysize 4096 \
  -validity 20000 -dname "CN=nxGir"
base64 -w0 nxgir.jks > nxgir.jks.txt
```

Then on GitHub, Settings, Secrets and variables,
Actions, New repository secret, add four:

| secret                    | value                  |
|---------------------------|------------------------|
| `NXGIR_KEYSTORE_BASE64`   | all of `nxgir.jks.txt` |
| `NXGIR_KEYSTORE_PASSWORD` | the password asked     |
| `NXGIR_KEY_ALIAS`         | `nxgir`                |
| `NXGIR_KEY_PASSWORD`      | the same password      |

An app signed with another key (a test build from
a computer, or a debug build) does not install over
a signed one: remove it first.

## Google Play

Play takes the bundle, `nxgir.aab`, not the APK. A
release build (with the key) makes both; on GitHub
a tag build keeps `nxgir-<version>.aab` with the
run (Artifacts, a zip), and only the APK goes on
the Releases page.

- **Signing**: at the first release choose to
  sign with your own key and upload `nxgir.jks`
  (Play App Signing, "Use a different key"), not a
  key made by Google. Then the APKs of the Releases
  page and the Play version install over each
  other.
- **Minimum**: Android 7 (`minSdkVersion` 24),
  what Play's automatic protection needs.
- **Target**: new apps and updates must target the
  Android of the year before (`targetSdkVersion`
  in `android/variables.gradle`: 36, Android 16,
  since August 2026). Raise it each year, with
  `compileSdkVersion` and the Android Gradle
  plugin (`android/build.gradle`).
- **Privacy policy**: `https://nxgir.am/en/privacy/`
  (`/privacy`, `privacyPage()` in `web/js/news.js`).
- **Data safety**: the app collects nothing
  (accounts and the visit counter are on the web
  site only, `offline_static()`); Auto Backup is
  Android's, to the user's own Drive.
- **The listing**: `store/` (its README).

## Test the backup

On a phone with the app (USB debugging on):

```sh
adb shell bmgr backupnow am.nxgir.app
adb uninstall am.nxgir.app
adb install app/nxgir.apk  # notes come back
```

## Not done yet

- the Play Store: the store listing and a privacy
  page (an `.aab`, `bundleRelease`, in place of the
  APK)
- smaller: the app has every book; it could
  download them from nxgir.am instead. The plan
  and the to-do list: `notes/app.md`
