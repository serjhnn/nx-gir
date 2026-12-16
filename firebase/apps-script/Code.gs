// Mails the admin each new message of messages/
// (sendMessage(), sendWish() in web/js/core.js).
// Runs in the admin's own Google account every
// 10 minutes: see firebase/apps-script/README.md.

const PROJECT = "nxgir-b55d0";
const DOCS = "https://firestore.googleapis.com/v1/"
  + "projects/" + PROJECT
  + "/databases/(default)/documents";
const LAST = "last"; // the newest t mailed

// run once by hand: the timer, and start from now
// (old messages are not mailed)
function setup() {
  ScriptApp.getProjectTriggers()
    .forEach((t) => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger("check")
    .timeBased().everyMinutes(10).create();
  PropertiesService.getScriptProperties()
    .setProperty(LAST, new Date().toISOString());
}

// the messages newer than the last mailed, in one
// mail to the account running the script
function check() {
  const props =
    PropertiesService.getScriptProperties();
  const last = props.getProperty(LAST)
    || new Date().toISOString();
  const msgs = newer(last);
  if (!msgs.length) return;
  const n = msgs.length;
  MailApp.sendEmail({
    to: Session.getEffectiveUser().getEmail(),
    subject: "nxGir: " + n + " new message"
      + (n > 1 ? "s" : ""),
    body: msgs.map(text).join("\n\n-----\n\n")
      + "\n\nhttps://nxgir.am/admin",
  });
  props.setProperty(LAST, msgs[n - 1].t);
}

// messages/ with t after last, the oldest first
function newer(last) {
  const q = { structuredQuery: {
    from: [{ collectionId: "messages" }],
    where: { fieldFilter: {
      field: { fieldPath: "t" },
      op: "GREATER_THAN",
      value: { timestampValue: last } } },
    orderBy: [{ field: { fieldPath: "t" },
      direction: "ASCENDING" }],
    limit: 50 } };
  const r = UrlFetchApp.fetch(DOCS + ":runQuery", {
    method: "post",
    contentType: "application/json",
    headers: {
      Authorization: "Bearer "
        + ScriptApp.getOAuthToken(),
      // bill the call to the Firebase project,
      // not to the script's own
      "x-goog-user-project": PROJECT },
    payload: JSON.stringify(q),
  });
  return JSON.parse(r.getContentText())
    .filter((x) => x.document)
    .map((x) => plain(x.document));
}

// a Firestore REST document as {id, k: "v", ...}
function plain(doc) {
  const m = { id: doc.name.split("/").pop() };
  for (const [k, v] of
    Object.entries(doc.fields || {})) {
    m[k] = v.stringValue ?? v.timestampValue;
  }
  return m;
}

function text(m) {
  return [
    "Kind: " + m.kind + " (" + (m.lang || "?")
      + ")",
    m.page ? "Page: " + m.page : "",
    m.email ? "E-mail: " + m.email : "",
    m.uid ? "Reader: " + m.uid : "Reader: guest",
    "Time: " + m.t,
    "",
    m.text,
  ].filter((s, i) => s || i === 5).join("\n");
}
