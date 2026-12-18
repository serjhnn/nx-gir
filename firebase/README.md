# Firebase

The accounts of nxgir.am (`web/js/account.js`,
`notes/dev/web.md`): Google sign-in (Firebase
Authentication) and the readers' bookmarks, notes,
starred books, saved searches and where they
stopped in Firestore,
project `nxgir-b55d0`.

- `firestore.rules`: each reader reads and writes
  only `users/<their uid>/data/`, and only documents
  `{k, v, t}`; and their own `profiles/<uid>`,
  which only the admin (`admin()`, the uid of
  `ADMIN` in `web/js/core.js`) can list, for the
  page `/admin`.
- `stats/<YYYY-MM-DD>`: the second visit counter
  (`stat()` in `web/js/core.js`): anyone may raise
  a count by one, only the admin reads
  (`/visits-firebase`); in its map `t` the
  minutes read of each part (`readStat()` in
  `web/js/core.js`, `readFlush()` in
  `web/js/part.js`), raised by 1 to 10; in `a`
  the minutes heard read aloud (`ttsFlush()` in
  `web/js/tts.js`), the same.
- `reader_settings/<YYYY-MM-DD>`: the settings
  readers use, once a day a browser
  (`viewStat()` in `web/js/part.js`): one map `n`
  of counts, `<map>_<value>`; anyone may raise
  each of the counts named in `k` by one, only
  the admin reads. `views/<day>-<map>`: the same
  till the end of 2026, a document a setting;
  read only.
- `chats/<id>`: the chat (`web/js/chat.js`), a
  conversation of a reader signed in, its
  messages in `posts`; the reader adds their own,
  the admin reads all and writes as the site, by
  name or as nxBot (`chatNew()`, `chatUser()`,
  `chatAdmin()`).
- `messages/<id>`: the older error reports and
  the guests' wishes for a book
  (`sendMessage()`, `sendWish()` in
  `web/js/core.js`): a reader signed in may
  create one, with their own uid, of known fields
  and lengths (`message()`, as `MSG_MAX`), its
  time the server's; only the admin reads and
  deletes them (on `/admin`, with the sender's
  profile).
- `firebase.json`, `.firebaserc`: for the Firebase
  CLI.

Deploy the rules after each change to them:

    cd firebase
    npx firebase-tools login
    npx firebase-tools deploy --only firestore:rules

Or paste `firestore.rules` into the console:
Firestore Database, Rules, Publish.

Set up once in the console:

- Authentication: Google on; Settings, Authorized
  domains: `nxgir.am` (and `localhost` to try the
  site at home).
- Firestore Database: created, the rules above.
- Google Cloud console, APIs & Services,
  Credentials: the browser key limited to the
  referrers `https://nxgir.am/*`,
  `https://nxgir-b55d0.firebaseapp.com/*` and
  `http://localhost/*`.

## Mail on each new message

`apps-script/`: a Google Apps Script that mails
the admin the new documents of `messages/` and the
readers' new messages in `chats/` (those the
admin has not read there yet, each with its
link), every 10 minutes, from and to the Google account that
runs it (no password, no key, no address in the
repository). Free, no Blaze plan. Set up once, in
the account that owns the Firebase project:

1. script.google.com, New project; name it
   `nxgir-mail`.
2. Project Settings (⚙): tick "Show
   appsscript.json manifest file in editor".
3. Editor: paste `apps-script/Code.gs` into
   `Code.gs`, `apps-script/appsscript.json` into
   `appsscript.json`; Save.
4. Choose `setup` in the function list, Run,
   allow the access it asks for ("Google hasn't
   verified this app": Advanced, Go to
   nxgir-mail). It starts the 10-minute timer,
   from now on.
5. To try: send a message from the site, choose
   `check`, Run; the mail comes in a minute.

If `check` fails with "Cloud Firestore API has
not been used in project …": Project Settings,
Google Cloud Platform (GCP) Project, Change
project, the project number of `nxgir-b55d0`
(Firebase console, Project settings).

Errors: Executions (☰ on the left). After a change
to `Code.gs` here, paste it again (no need to run
`setup` again: chats are looked for from the last
message mailed). Tested in
`tests/test_mail_script.py`.
