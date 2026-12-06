# Firebase

`firebase-app-compat.js` and `firebase-auth-compat.js`
are the Firebase JS SDK 13.4.0 (npm `firebase@13.4.0`,
Apache-2.0, see `LICENSE`), copied as npm gives them,
without the source map line:

    npm pack firebase@13.4.0
    tar xzf firebase-13.4.0.tgz
    cp package/firebase-app-compat.js \
      package/firebase-auth-compat.js .
    sed -i 's#^//\# sourceMappingURL=.*$##' *.js

They set the global `firebase` (the "compat" builds),
so the site's plain scripts can use them with no
build step. Only the sign-in with Google uses them:
`js/account.js` loads them when Settings is opened or
when the reader is signed in. The saved things go to
Firestore by its REST API (`fetch`), so the Firestore
SDK is not here. Not in the Android app or the copy
saved for offline (`NOT_OFFLINE` in
`scripts/build-site.py`).
