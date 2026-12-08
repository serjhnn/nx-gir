# Firebase

The accounts of nxgir.am (`web/js/account.js`,
`notes/dev/web.md`): Google sign-in (Firebase
Authentication) and the readers' bookmarks, notes,
starred books and where they stopped in Firestore,
project `nxgir-b55d0`.

- `firestore.rules`: each reader reads and writes
  only `users/<their uid>/data/`, and only documents
  `{k, v, t}`; and their own `profiles/<uid>`,
  which only the admin (`admin()`, the uid of
  `ADMIN` in `web/js/core.js`) can list, for the
  page `/admin`.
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
