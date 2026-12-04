#!/usr/bin/env node
// The app's scripts share one scope and run in
// order: code that runs at load may use only what
// is defined before it, in its own file or in one
// loaded earlier (notes/app-js-split.md). This
// reads the scripts with TypeScript's parser and
// lists each statement run at load that needs a
// name defined later, following the functions it
// uses (all of their bodies: a little more than
// runs, never less).
//
//   node scripts/check-load-order.js a.js b.js ...
//
// Exit 1 on a problem, 2 without TypeScript.

const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

function typescript() {
  try {
    return require("typescript");
  } catch (e) {
    try {
      const root = execSync("npm root -g",
        { encoding: "utf8", stdio: "pipe" }).trim();
      return require(path.join(root, "typescript"));
    } catch (e2) {
      console.log("needs typescript (npm i -g)");
      process.exit(2);
    }
  }
}
const ts = typescript();

// name -> where it is declared: {idx, fn, node}
const decl = new Map();
const stmts = [];

function names(n, out) {
  if (ts.isIdentifier(n)) out.push(n.text);
  else ts.forEachChild(n, (c) => names(c, out));
  return out;
}

function read(file) {
  const src = fs.readFileSync(file, "utf8");
  const sf = ts.createSourceFile(file, src,
    ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
  for (const st of sf.statements) {
    const pos = sf.getLineAndCharacterOfPosition(
      st.getStart());
    const rec = { file, line: pos.line + 1, st, sf,
      idx: stmts.length };
    stmts.push(rec);
    if ((ts.isFunctionDeclaration(st)
      || ts.isClassDeclaration(st)) && st.name) {
      decl.set(st.name.text,
        { ...rec, fn: ts.isFunctionDeclaration(st) });
    } else if (ts.isVariableStatement(st)) {
      for (const d of st.declarationList.declarations) {
        for (const n of names(d.name, [])) {
          decl.set(n, { ...rec, fn: false });
        }
      }
    }
  }
}

const LATER = (n) => ts.isFunctionExpression(n)
  || ts.isArrowFunction(n)
  || ts.isFunctionDeclaration(n)
  || ts.isMethodDeclaration(n)
  || ts.isAccessor(n);

// the top-level names node uses; eager: not inside
// the functions it makes (they run later)
function uses(node, eager) {
  const out = new Set();
  const walk = (n) => {
    if (eager && n !== node && LATER(n)) return;
    if (ts.isIdentifier(n) && decl.has(n.text)) {
      const p = n.parent;
      const key = p && (
        (ts.isPropertyAccessExpression(p)
          && p.name === n)
        || (ts.isPropertyAssignment(p) && p.name === n));
      if (!key) out.add(n.text);
    }
    ts.forEachChild(n, walk);
  };
  if (ts.isFunctionDeclaration(node)) {
    if (node.body) ts.forEachChild(node.body, walk);
  } else {
    walk(node);
  }
  return out;
}

const body = new Map();
function needs(name, seen) {
  if (seen.has(name)) return;
  seen.add(name);
  const d = decl.get(name);
  if (!d.fn) return;
  if (!body.has(name)) body.set(name, uses(d.st, false));
  for (const n of body.get(name)) needs(n, seen);
}

for (const f of process.argv.slice(2)) read(f);
let bad = 0;
for (const s of stmts) {
  if (ts.isFunctionDeclaration(s.st)) continue;
  const seen = new Set();
  for (const n of uses(s.st, true)) needs(n, seen);
  const later = [...seen]
    .filter((n) => decl.get(n).idx > s.idx);
  if (!later.length) continue;
  bad++;
  const text = s.st.getText(s.sf).split("\n")[0];
  const where = (n) => {
    const d = decl.get(n);
    return `${n} (${path.basename(d.file)}:${d.line})`;
  };
  console.log(`${path.basename(s.file)}:${s.line} `
    + `${text.slice(0, 40)} needs `
    + later.slice(0, 4).map(where).join(", ")
    + (later.length > 4
      ? ` +${later.length - 4} more` : ""));
}
console.log(`${stmts.length} statements, ${bad} problems`);
process.exit(bad ? 1 : 0);
