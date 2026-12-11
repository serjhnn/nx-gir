// nx-gir web: search across the library, the engine
// and the search page (/search). Loaded when it is
// needed (need("search") in app.js; notes/search.md,
// notes/app-js-split.md). The search box on every
// page and the reading of lines stay in app.js.
"use strict";

// lines a book shows before "all its lines"
const SEARCH_FIRST = 2;

// a similar search takes this many words at most (the
// first ones), and looks for the forms of a word only
// up to FORMS_MAX words: a long line is searched as
// it is written
const SIM_MAX = 16;

const FORMS_MAX = 6;

// a word of two with so few lines or fewer is rare
// enough to be a result alone
const RARE = 300;

// lines read and ranked in a similar search; lines
// checked for a phrase
const RANK_MAX = 200;

// the same when the reader asks to search deeper
const RANK_DEEP = 800;

// ranked lines shown at first, and with each "more"
const SIM_PAGE = 20;

// spellings shown (the most found)
const SPELLS = 10;

const PHRASE_MAX = 400;

const PHRASE_DEEP = 1600;

// the fuzzy files and shortest key; keys tried for a
// word with no line (as FUZZ, FUZZ_MIN in
// nxgir_search.py)
const FUZZ = 64;

const FUZZ_MIN = 4;

const FUZZ_KEYS = 5;

// a word with this many lines or fewer is tried with
// the keys one edit away that have FUZZ_MORE times as
// many
const FUZZ_FEW = 2;

const FUZZ_MORE = 10;

// The cases of modern Armenian (the translations),
// which the lemma table (Grabar) does not know: a
// word is found with these endings too (Օսրոյենե
// also as Օսրոյենեում, քաղաք as քաղաքներից), and a
// word searched with one of them from its stem too.
// The longest first.
const MODERN_ENDINGS = ["ներում", "ներից", "ներով",
  "ներին", "ների", "ները", "ներն", "երում", "երից",
  "երով", "երին", "երի", "երը", "երն", "ներ", "եր",
  "յում", "յից", "յով", "յին", "յի", "ում", "ից",
  "ով", "ին", "ու", "յը", "ի", "ը", "ն"];

// the shortest stem an ending is taken from
const STEM_MIN = 4;

// the lemma table: key -> the groups of keys (forms
// of one word) it is in; none if it cannot be read
let searchLemmas = null;

async function lemmaMap() {
  if (!searchLemmas) {
    searchLemmas = api("search-lemmas").then((d) => {
      const by = new Map();
      for (const g of d.groups) {
        for (const k of g) {
          if (!by.has(k)) by.set(k, []);
          by.get(k).push(g);
        }
      }
      return by;
    }).catch(() => new Map());
  }
  return searchLemmas;
}

// a word's entry with the entries of all the forms
// of its word (lemma table), spellings together
async function formsEntry(w) {
  const f = await searchEntry(w);
  f.keys = [f.key];
  if (f.entry && f.entry["*"]) return f;
  const by = await lemmaMap();
  const others = new Set();
  for (const g of by.get(f.key) || []) {
    for (const k of g) if (k !== f.key) others.add(k);
  }
  for (const k of await modernForms(f.key)) {
    others.add(k);
  }
  if (!others.size) return f;
  const more = await Promise.all(
    [...others].map(searchEntry));
  const entry = { ...f.entry };
  let found = !!f.entry;
  for (const m of more) {
    if (m.entry && !m.entry["*"]) {
      Object.assign(entry, m.entry);
      found = true;
    }
  }
  return { key: f.key, entry: found ? entry : null,
    keys: [f.key, ...others] };
}

// the keys (of `keys`, the index keys that start
// with the same two letters) that are the key, or its
// stem, with a modern ending; not the key itself
function modernKeys(key, keys) {
  const stems = [key];
  const e = MODERN_ENDINGS.find((x) => key.endsWith(x)
    && key.length - x.length >= STEM_MIN);
  if (e) stems.push(key.slice(0, -e.length));
  const want = new Set();
  for (const s of stems) {
    if (s.length < STEM_MIN) continue;
    want.add(s);
    for (const x of MODERN_ENDINGS) want.add(s + x);
  }
  want.delete(key);
  return keys.filter((k) => want.has(k));
}

// modernKeys() of a key, from the fuzzy file of its
// first two letters (all the keys that start so)
async function modernForms(key) {
  if (key.length < STEM_MIN) return [];
  try {
    const group = await fuzzyGroup("p",
      key.slice(0, 2));
    return modernKeys(key, group.map((r) => r[0]));
  } catch (e) {
    return [];
  }
}

// a search: its words, and the words in quotes (a
// phrase: next to each other, in that order)
function parseQuery(q) {
  const m = q.match(/["«“„]([^"«»“”„]+)["»”“]/);
  const phrase = m && m[1].match(SEARCH_WORD);
  // a word once, however it is written (Արքայ, արքայ)
  const seen = new Set();
  const words = (q.match(SEARCH_WORD) || []).filter((w) => {
    const k = loose(w);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
  return {
    words,
    phrase: phrase && phrase.length > 1 ? phrase : null,
  };
}

// how a search is run: "phrase" (quotes), "similar"
// (2 words or more: the lines nearest to them, ranked)
// or "all" (the lines with every word)
function searchMode(q, mode) {
  const { words, phrase } = parseQuery(q);
  if (phrase) return "phrase";
  if (mode === "all" || words.length < 2) return "all";
  return "similar";
}

// how many of n words a line needs to be a result:
// one of two, all but one of three or four, then
// three in five
function needOf(n) {
  if (n <= 2) return 1;
  return n <= 4 ? n - 1 : Math.ceil(n * 0.6);
}

// as fuzz_bucket() in nxgir_search.py
function fuzzBucket(part) {
  let x = 0x811c9dc5;
  for (const ch of part) {
    x = Math.imul(x ^ ch.codePointAt(0), 0x01000193);
  }
  return (x >>> 0) % FUZZ;
}

// is b one edit away from a: a letter changed, left
// out, added, or two next to each other swapped
function near1(a, b) {
  if (a === b) return false;
  const d = a.length - b.length;
  if (d > 1 || d < -1) return false;
  let i = 0;
  while (i < a.length && i < b.length
    && a[i] === b[i]) i++;
  if (d === 0) {
    return a.slice(i + 1) === b.slice(i + 1)
      || (a[i] === b[i + 1] && a[i + 1] === b[i]
        && a.slice(i + 2) === b.slice(i + 2));
  }
  return d > 0 ? a.slice(i + 1) === b.slice(i)
    : a.slice(i) === b.slice(i + 1);
}

// the keys of a fuzzy group (two letters: the start
// of the key, kind "p", or its end, "s")
async function fuzzyGroup(kind, part) {
  const n = fuzzBucket(part);
  const k = "fuzzy/" + kind + "/" + n;
  if (!searchCache.has(k)) {
    searchCache.set(k, api("search-fuzzy?k=" + kind
      + "&n=" + n).catch((e) => {
      searchCache.delete(k);
      throw e;
    }));
  }
  return (await searchCache.get(k))[part] || [];
}

// the keys one edit away from a key, the most common
// first: for a key that no line has (a slip in typing
// or in the spelling), or one that very few have, only
// those `own` lines times FUZZ_MORE or more. An edit
// leaves the first two letters or the last two whole
// (FUZZ_MIN letters or more).
async function fuzzyKeys(key, own = 0) {
  if (key.length < FUZZ_MIN) return [];
  try {
    const [a, b] = await Promise.all([
      fuzzyGroup("p", key.slice(0, 2)),
      fuzzyGroup("s", key.slice(-2))]);
    const seen = new Map();
    for (const [k, n] of a.concat(b)) {
      if (!seen.has(k) && n >= own * FUZZ_MORE
        && near1(key, k)) seen.set(k, n);
    }
    return [...seen].sort((x, y) => y[1] - x[1])
      .slice(0, FUZZ_KEYS).map((x) => x[0]);
  } catch (e) {
    return [];
  }
}

// one word of a search: its keys and lines {id:
// [spelling]}; a word too common to search alone
// ({w, common: lines}); a word with no line, or with
// FUZZ_FEW or fewer (a slip in a book), found as typed
// also has the keys one edit away (`near`)
async function wordHits(w, forms) {
  const f = await (forms ? formsEntry : searchEntry)(w);
  if (f.entry && f.entry["*"]) {
    return { w, common: f.entry["*"] };
  }
  let keys = f.keys || [f.key];
  const entry = f.entry ? { ...f.entry } : {};
  const own = linesOf(entry).size;
  let near = [];
  if (own <= FUZZ_FEW) {
    near = await fuzzyKeys(f.key, own);
    const more = await Promise.all(
      near.map((k) => searchEntry(k)));
    for (const m of more) {
      if (m.entry && !m.entry["*"]) {
        Object.assign(entry, m.entry);
      }
    }
    keys = own ? keys.concat(near) : near.length
      ? near : keys;
  }
  const got = linesOf(entry);
  return { w, keys, got, near };
}

// the order of lines "part:line"
function byId(a, b) {
  const [p, n] = a.split(":").map(Number);
  const [q, m] = b.split(":").map(Number);
  return p - q || n - m;
}

// how near a line is to the words of a search: groups
// are the keys of each word (a Set), wt their weights
// (the rarer, the more). {m: words in it, gap: words
// between the nearest of them, inorder, score 0..1.05}:
// the share of the weight it has, less when they are
// far apart, a little more in the order typed.
function lineScore(text, groups, wt) {
  const ev = [];
  let pos = 0;
  for (const w of text.matchAll(SEARCH_WORD)) {
    const k = loose(w[0]);
    groups.forEach((g, i) => {
      if (g.has(k)) ev.push([pos, i]);
    });
    pos++;
  }
  const have = [...new Set(ev.map((e) => e[1]))];
  if (!have.length) {
    return { m: 0, gap: 0, inorder: false, score: 0,
      have: [] };
  }
  // the shortest stretch with each word found
  const count = new Map();
  let best = null;
  let a = 0;
  for (let b = 0; b < ev.length; b++) {
    count.set(ev[b][1], (count.get(ev[b][1]) || 0) + 1);
    while (count.size === have.length) {
      const span = ev[b][0] - ev[a][0];
      if (!best || span < best[0]) best = [span, a, b];
      const c = count.get(ev[a][1]) - 1;
      if (c) count.set(ev[a][1], c);
      else count.delete(ev[a][1]);
      a++;
    }
  }
  const first = new Map();
  for (let i = best[1]; i <= best[2]; i++) {
    if (!first.has(ev[i][1])) first.set(ev[i][1], i);
  }
  const order = [...first].sort((x, y) => x[1] - y[1])
    .map((x) => x[0]);
  const inorder = order.every((x, i) => !i
    || order[i - 1] < x);
  const gap = best[0] - (have.length - 1);
  const all = wt.reduce((s, x) => s + x, 0);
  const cov = have.reduce((s, i) => s + wt[i], 0) / all;
  const score = cov * (0.35 + 0.65 / (1 + gap / 5))
    + (inorder && have.length > 1 ? 0.05 : 0);
  return { m: have.length, gap, inorder, score, have };
}

// does a line have the words of a phrase, each next to
// the one before, in that order; groups: their keys
function hasPhrase(text, groups) {
  const ks = [...text.matchAll(SEARCH_WORD)]
    .map((w) => loose(w[0]));
  for (let i = 0; i + groups.length <= ks.length; i++) {
    if (groups.every((g, j) => g.has(ks[i + j]))) {
      return true;
    }
  }
  return false;
}

// texts of lines "part:line", a few files at a time
async function textsOf(ids, parts) {
  const out = new Map();
  for (let i = 0; i < ids.length; i += 24) {
    await Promise.all(ids.slice(i, i + 24).map(
      async (id) => {
        const [p, n] = id.split(":").map(Number);
        try {
          out.set(id, await lineText(parts.parts[p][0],
            n));
        } catch (e) {}
      }));
  }
  return out;
}

// The lines nearest to the words: those with all of
// them, then those with all but one (a lone word of
// two only if it is rare), the best RANK_MAX by their
// weight read and ranked (lineScore; `max` of them,
// RANK_MAX, or RANK_DEEP for a deeper search). A word too common
// to search (`common`, [word, lines]) picks no line but
// counts when the lines are ranked: it is looked for in
// their text, so that "եւ պատարագ ի" prefers the lines
// with those words in a row. {ranked, cut}.
async function similarLines(alive, parts, common = [],
  words = [], max = RANK_MAX) {
  const wt = alive.map((x) =>
    Math.log10(2e6 / (x.got.size + 1)));
  const wtAll = wt.concat(common.map(([, n]) =>
    Math.log10(2e6 / (n + 1))));
  const need = needOf(alive.length);
  const by = new Map();
  alive.forEach((x, i) => {
    for (const id of x.got.keys()) {
      if (!by.has(id)) by.set(id, []);
      by.get(id).push(i);
    }
  });
  const pool = [];
  for (const [id, a] of by) {
    if (a.length < need) continue;
    if (a.length === 1 && alive.length === 2
      && alive[a[0]].got.size > RARE) continue;
    pool.push({ id,
      s: a.reduce((s, i) => s + wt[i], 0) });
  }
  pool.sort((x, y) => y.s - x.s || byId(x.id, y.id));
  const top = pool.slice(0, max);
  const texts = await textsOf(top.map((x) => x.id),
    parts);
  // the words in the order typed, for the order of a
  // line; `pick`: the ones that pick lines
  const all = alive.map((x, i) => ({ w: x.w, pick: true,
    keys: new Set(x.keys), wt: wt[i] })).concat(
    common.map(([w], i) => ({ w, pick: false,
      keys: new Set([loose(w)]),
      wt: wtAll[alive.length + i] })));
  const at = (x) => words.indexOf(x.w);
  all.sort((x, y) => at(x) - at(y));
  const groups = all.map((x) => x.keys);
  const weights = all.map((x) => x.wt);
  const ranked = top.map(({ id }) => {
    const t = texts.get(id);
    const r = t ? lineScore(t, groups, weights) : null;
    // the words that pick lines: how many of them
    const m = r ? r.have.filter((i) => all[i].pick)
      .length : need;
    return { id, of: alive.length, m,
      score: r ? r.score : 0 };
  }).filter((x) => x.m >= need);
  ranked.sort((x, y) => y.score - x.score
    || byId(x.id, y.id));
  return { ranked,
    cut: pool.length > max ? pool.length : 0 };
}

// The lines of a search, by its mode (searchMode()).
// "all": those with all its words (each in either
// spelling, or near it). "phrase": those of them with
// the words in quotes next to each other. "similar":
// ranked (similarLines()), `ranked` is the list. A word
// too common to search alone is left out when there
// are others.
async function findLines(q, forms = true,
  mode = "similar", deep = false) {
  const parsed = parseQuery(q);
  const { phrase } = parsed;
  const kind = searchMode(q, mode);
  const words = kind === "similar"
    ? parsed.words.slice(0, SIM_MAX) : parsed.words;
  // a phrase, and a long line, are the words as
  // written, not their forms
  const exact = kind === "phrase" || words.length > FORMS_MAX;
  const found = await Promise.all(words.map((w) =>
    wordHits(w, forms && !exact)));
  const common = [];
  const used = [];
  for (const x of found) {
    if (x.common) common.push([x.w, x.common]);
    else used.push(x);
  }
  const spelled = used.map((x) => [x.w, x.keys, x.got]);
  const out = { words, common, spelled, kind,
    first: parsed.words.length > words.length
      ? words.length : 0,
    // words with no line, even one edit away
    missing: used.filter((x) => !x.got.size)
      .map((x) => x.w),
    near: used.filter((x) => x.near.length)
      .map((x) => [x.w, x.near]),
    keys: new Set(spelled.flatMap((x) => x[1])),
    lines: [], ranked: null, cut: 0 };
  const alive = used.filter((x) => x.got.size);
  if (!used.length) return out;
  if (kind === "similar") {
    out.read = deep ? RANK_DEEP : RANK_MAX;
    const r = await similarLines(alive, await partsOf(),
      common, words, out.read);
    out.ranked = r.ranked;
    out.cut = r.cut;
    out.lines = r.ranked.map((x) => x.id);
    return out;
  }
  let lines = null;
  for (const x of used) {
    lines = lines === null ? new Set(x.got.keys())
      : new Set([...lines].filter((id) =>
        x.got.has(id)));
  }
  lines = [...lines].sort(byId);
  if (kind === "phrase") {
    const parts = await partsOf();
    const groups = phrase.map((w) => {
      const x = used.find((y) => y.w === w);
      return x ? new Set(x.keys) : new Set([loose(w)]);
    });
    out.read = deep ? PHRASE_DEEP : PHRASE_MAX;
    if (lines.length > out.read) {
      out.cut = lines.length;
      lines = lines.slice(0, out.read);
    }
    const texts = await textsOf(lines, parts);
    lines = lines.filter((id) => texts.has(id)
      && hasPhrase(texts.get(id), groups));
    // a common word of the phrase is not in the lines
    out.keys = new Set([...out.keys,
      ...phrase.map(loose)]);
  }
  out.lines = lines;
  return out;
}

// the lines of a search, by author and book, in the
// Library's order; in a book the Grabar lines first
function grouped(parts, ids, where) {
  let hits = [];
  for (const id of ids) {
    const [p, line] = id.split(":").map(Number);
    const [name, b, n] = parts.parts[p];
    const top = name.split("/")[0];
    if (where !== "all" && top !== where) continue;
    hits.push({ id, ids: [id], name, top, b, n, line,
      a: parts.books[b][2] });
  }
  if (where === "all") hits = paired(hits, parts);
  const tops = { grabar: 0, ashkharhabar: 1 };
  hits.sort((x, y) => x.a - y.a || x.b - y.b
    || tops[x.top] - tops[y.top] || x.n - y.n
    || x.line - y.line);
  const authors = [];
  for (const x of hits) {
    let a = authors[authors.length - 1];
    if (!a || a.a !== x.a) {
      a = { a: x.a, books: [], lines: 0 };
      authors.push(a);
    }
    let bk = a.books[a.books.length - 1];
    if (!bk || bk.b !== x.b) {
      bk = { b: x.b, hits: [] };
      a.books.push(bk);
    }
    bk.hits.push(x);
    a.lines++;
  }
  return { hits, authors };
}

// only the lines that have this spelling of a word
function withSpelling(g, f, sp, similar) {
  const has = (id) => f.spelled.some(([, , got]) =>
    (got.get(id) || []).includes(sp));
  const hits = g.hits.filter((x) => x.ids.some(has));
  if (similar) return { hits, authors: [] };
  const keep = new Set(hits);
  const authors = [];
  for (const a of g.authors) {
    const books = [];
    for (const bk of a.books) {
      const k = bk.hits.filter((x) => keep.has(x));
      if (k.length) books.push({ b: bk.b, hits: k });
    }
    if (!books.length) continue;
    authors.push({ a: a.a, books, lines: books
      .reduce((n, bk) => n + bk.hits.length, 0) });
  }
  return { hits, authors };
}

// the lines of a similar search as they are ranked
// (no grouping by author): the best first
function flatHits(parts, ranked, where) {
  let hits = [];
  for (const r of ranked) {
    const [p, line] = r.id.split(":").map(Number);
    const [name, b, n] = parts.parts[p];
    const top = name.split("/")[0];
    if (where !== "all" && top !== where) continue;
    hits.push({ id: r.id, ids: [r.id], name, top, b, n,
      line, a: parts.books[b][2], m: r.m, of: r.of });
  }
  if (where === "all") hits = paired(hits, parts);
  return { hits, authors: [] };
}

// A Grabar line and its translation (the same line
// of the same part in ashkharhabar/) as one result:
// the Grabar line, and under it its translation,
// whichever of the two has the word
function paired(hits, parts) {
  if (!parts.names) {
    parts.names = new Set(parts.parts.map((x) => x[0]));
  }
  const by = new Map();
  for (const x of hits) {
    const rest = x.name.slice(x.name.indexOf("/") + 1);
    const k = rest + ":" + x.line;
    const g = "grabar/" + rest;
    const t = "ashkharhabar/" + rest;
    const y = by.get(k);
    if (y) {
      y.ids.push(x.id);
      continue;
    }
    const main = parts.names.has(g) ? g : x.name;
    by.set(k, { ...x, id: k, name: main,
      top: main.split("/")[0],
      pair: main !== t && parts.names.has(t) ? t
        : null });
  }
  return [...by.values()];
}

// the line, the words searched marked, cut around
// the first of them (a line without them: its start)
function hitSnippet(text, keys) {
  const marks = [];
  for (const m of text.matchAll(SEARCH_WORD)) {
    if (keys.has(loose(m[0]))) {
      marks.push([m.index, m.index + m[0].length]);
    }
  }
  let a = 0;
  let b = text.length;
  if (marks.length) {
    a = Math.max(0, marks[0][0] - 40);
    b = Math.min(text.length, marks[0][1] + 100);
    if (a > 0) a = text.indexOf(" ", a) + 1 || a;
    if (b < text.length) {
      b = text.lastIndexOf(" ", b);
      if (b <= marks[0][1]) b = marks[0][1];
    }
  } else if (b > 140) {
    b = text.lastIndexOf(" ", 140);
    if (b < 1) b = 140;
  }
  const out = [a > 0 ? "… " : ""];
  let at = a;
  for (const [x, y] of marks) {
    if (x < a || y > b) continue;
    out.push(text.slice(at, x),
      h("mark", {}, text.slice(x, y)));
    at = y;
  }
  out.push(text.slice(at, b), b < text.length
    ? " …" : "");
  return out;
}

// fill the lines of the results as they come into
// view
const snippetsSeen = new IntersectionObserver(
  (entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      snippetsSeen.unobserve(e.target);
      const el = e.target;
      lineText(el.dataset.name, Number(el.dataset.line))
        .then((t) => el.replaceChildren(
          ...hitSnippet(t, el.keys)))
        .catch(() => el.replaceChildren("…"));
    }
  }, { rootMargin: "200px" });

// one line found: where it is and its text
function hitItem(x, i, ctx) {
  const parts = ctx.parts.books[x.b][3] > 1;
  const where = t("s.where", parts ? x.n : 0,
    x.line);
  // a ranked list has no author and book above it
  const book = ctx.flat ? h("span", { lang: "hy",
    class: "book" }, ctx.parts.authors[
      ctx.parts.books[x.b][2]][1] + " · "
      + ctx.parts.books[x.b][1] + " · ") : null;
  // a line with some of the words: how many
  const some = x.m && x.m < x.of ? h("span",
    { class: "chip some" }, t("s.match", x.m, x.of))
    : null;
  const line = (name, cls) => {
    const snip = h("span", { class: cls,
      lang: "hy" }, "…");
    snip.dataset.name = name;
    snip.dataset.line = x.line;
    snip.keys = ctx.keys;
    snippetsSeen.observe(snip);
    return snip;
  };
  // under Բոլորը a Grabar line with its translation
  // is one result; a line alone says which it is
  const tag = ctx.where === "all" && !x.pair
    && x.top !== "grabar";
  return h("li", {}, h("a", {
    href: hitHref(ctx.q, x.name, x.line, i) },
  h("span", { class: "where" },
    tag ? h("span", { class: "chip" },
      searchInName(x.top)) : null, some, book, where),
  line(x.name, "snip"),
  x.pair ? line(x.pair, "snip tr") : null));
}

function bookHref(key) {
  return /\.(txt|md)$/.test(key)
    ? "/read/grabar/" + enc(key)
    : "/b/grabar/" + enc(key);
}

// an author's books and their lines
function authorBooks(a, ctx) {
  const box = h("div", { class: "s-in" });
  for (const bk of a.books) {
    const [key, title] = ctx.parts.books[bk.b];
    const list = h("ul", { class: "s-hits" });
    const shown = (n) => {
      list.replaceChildren(...bk.hits.slice(0, n)
        .map((x) => hitItem(x, ctx.index.get(x.id),
          ctx)));
    };
    shown(SEARCH_FIRST);
    const all = bk.hits.length > SEARCH_FIRST
      ? btn(t("s.alllines", bk.hits.length), () => {
        shown(bk.hits.length);
        all.remove();
      }, { class: "s-all" }) : null;
    box.append(h("a", { class: "s-book",
      href: bookHref(key) },
    h("span", { lang: "hy" }, title),
    h("span", { class: "meta" },
      t("s.lines", bk.hits.length))), list);
    // append() would show a null as "null"
    if (all) box.append(all);
  }
  return box;
}

// authors and books whose name has every word of
// q (as the start of one of its words), in either
// spelling; an author also by its English and
// Russian names (names: /api/authors), shown as
// "also"; a book also by the titles of its card
// (titles: /api/authors), shown the same way
function nameHits(q, parts, names, titles = {}) {
  const fits = nameFits(q);
  const authors = [];
  parts.authors.forEach(([id, name], i) => {
    if (fits(name)) {
      authors.push({ id, name, i });
      return;
    }
    const other = Object.entries(names[id] || {})
      .find(([l, n]) => l !== "hy" && fits(n));
    if (other) {
      authors.push({ id, name, i, also: other[1] });
    }
  });
  // a book also by its co-authors' names
  const coFits = ([id, name]) => fits(name)
    || Object.values(names[id] || {}).some(fits);
  const co = parts.with || {};
  // a co-author has no folder: a row of its own, to
  // its first book (bi), with the books it is in
  const seen = new Set(authors.map((a) => a.id));
  for (const [bi, list] of Object.entries(co)) {
    for (const c of list) {
      if (seen.has(c[0]) || !coFits(c)) continue;
      seen.add(c[0]);
      const also = Object.entries(names[c[0]] || {})
        .find(([l, n]) => l !== "hy" && fits(n));
      authors.push({ id: c[0], name: c[1],
        bi: Number(bi), co: true,
        also: also && !fits(c[1]) ? also[1] : "",
        n: Object.values(co).filter((l) =>
          l.some((x) => x[0] === c[0])).length });
    }
  }
  const books = parts.books
    .map(([key, name, ai], i) => ({ key, name, ai,
      co: co[i] || [] }))
    .filter((b) => {
      if (fits(b.name) || b.co.some(coFits)) {
        return true;
      }
      const t = Object.entries(titles[b.key] || {})
        .find(([l, n]) => l !== "hy" && fits(n));
      if (t) b.also = t[1];
      return !!t;
    });
  return { authors, books };
}

// the names found, above the lines
function nameList(q, parts, names, titles) {
  const { authors, books } = nameHits(q, parts,
    names, titles);
  if (!authors.length && !books.length) return null;
  const n = (ai) => parts.books
    .filter((b) => b[2] === ai).length;
  const list = h("ul", { class: "shelf s-names" });
  for (const a of authors) {
    const to = a.co ? bookHref(parts.books[a.bi][0])
      : "/library/" + enc(a.id);
    list.append(h("li", {}, h("a", { class: "row",
      href: to },
    icon(ICONS.person, "ico"),
    h("span", { class: "name", lang: "hy" }, a.name,
      a.also ? h("span", { class: "by" }, a.also)
        : null),
    h("span", { class: "meta" },
      t("s.books", a.co ? a.n : n(a.i)))),
    authorInfoBtn(a.id, a.name)));
  }
  const rows = books.map((b) => h("li", {},
    h("a", { class: "row", href: bookHref(b.key) },
      icon(ICONS.book, "ico"),
      h("span", { class: "name", lang: "hy" }, b.name,
        h("span", { class: "by" },
          (b.also ? [b.also] : []).concat(
            b.co.map((c) => c[1]),
            [parts.authors[b.ai][1]]).join(" · "))))));
  // a common title (Պատմութիւն Հայոց): the first
  // few, and a button for the rest
  const FEW = 5;
  list.append(...rows.slice(0, FEW));
  const more = rows.length > FEW ? btn(
    t("s.allbooks", rows.length), () => {
    list.append(...rows.slice(FEW));
    more.remove();
  }, { class: "link-btn s-names-more" }) : null;
  return h("section", {},
    h("h2", { class: "s-head2" }, t("s.names")),
    list, more);
}

// a similar search's lines, the best first: a few,
// and a button for more
function ranking(hits, ctx) {
  const list = h("ul", { class: "s-hits s-ranked" });
  const box = h("div", {}, list);
  let n = 0;
  const more = () => {
    const k = Math.min(hits.length, n + SIM_PAGE);
    list.append(...hits.slice(n, k).map((x, i) =>
      hitItem(x, n + i, ctx)));
    n = k;
    if (n >= hits.length) next.remove();
  };
  const next = btn(t("s.more", SIM_PAGE), more,
    { class: "s-all" });
  box.append(next);
  more();
  return box;
}

async function searchPage(query) {
  const p = new URLSearchParams(query);
  const q = (p.get("q") || "").trim();
  const where = SEARCH_IN.includes(p.get("in"))
    ? p.get("in") : "grabar";
  const forms = p.get("forms") !== "0";
  const mode = p.get("m") === "all" ? "all" : "similar";
  // read more lines (RANK_DEEP, PHRASE_DEEP)
  const deep = p.get("deep") === "1";
  // only the lines with this spelling of the word
  const spell = p.get("sp") || "";
  const open = new Set((p.get("open") || "")
    .split(",").filter(Boolean));
  document.title = (q ? q + " · " : "")
    + t("nav.search") + " · " + NAME;
  // the blog post on how search works
  const how = () => h("a", { class: "s-how",
    href: "/blog/search" }, t("s.how") + " →");
  // this search with its filters, kept: in the
  // recent ones, and saved by ☆
  const here = searchHref(q, where, null, forms, mode,
    deep, spell);
  const words = q.match(SEARCH_WORD);
  if (words) rememberSearch(q, here);
  const save = words ? h("button", { type: "button",
    class: "s-save" }) : null;
  const drawSave = () => {
    const on = searchSaved(here);
    save.setAttribute("aria-pressed", String(on));
    save.textContent = (on ? "★ " : "☆ ")
      + t(on ? "s.saved" : "s.save");
    save.title = t(on ? "s.unsave" : "s.save");
  };
  if (save) {
    drawSave();
    save.addEventListener("click", () => {
      toggleSavedSearch(q, here);
      drawSave();
    });
  }
  const head = [
    h("p", { class: "crumbs" },
      h("a", { href: "/" }, t("home"))),
    h("div", { class: "s-title" },
      h("h1", {}, t("nav.search")), save),
    withHome(searchBox(q)),
    // for an exact match: the words in quotes
    words ? h("p", { class: "hint s-tip" },
      t("s.exact"), " ", how()) : null,
  ];
  const say = (...x) => show(...head,
    h("p", { class: "sub" }, ...x));
  if (!q.match(SEARCH_WORD)) {
    say(t("s.hint"), " ", how());
    return;
  }
  // the first search of `nxgir web` waits for its
  // index
  say(t("s.wait"));
  const at = pageNow();
  const [parts, f, about] = await Promise.all([
    partsOf(), findLines(q, forms, mode, deep),
    authorsAbout()]);
  const similar = f.kind === "similar";
  // the lines in the order shown: ranked, or by author
  const shape = (w, sp = spell) => {
    const g = similar
      ? flatHits(parts, f.ranked, w)
      : grouped(parts, f.lines, w);
    return sp ? withSpelling(g, f, sp, similar) : g;
  };
  // gone to another page meanwhile
  if (pageNow() !== at) return;
  // how many parts each book has, for "մաս n"
  for (const b of parts.books) b[3] = 0;
  const seen = new Set();
  for (const [name, b] of parts.parts) {
    const k = b + ":" + name.split("/").pop();
    if (!seen.has(k)) parts.books[b][3]++;
    seen.add(k);
  }
  const counts = {};
  for (const w of SEARCH_IN) {
    counts[w] = shape(w).hits.length;
  }
  const g = shape(where);
  // the list in the order shown, for the reader
  const index = new Map(g.hits.map((x, i) =>
    [x.id, i]));
  const remember = () => {
    try {
      sessionStorage.setItem(FOUND, JSON.stringify({
        q, back: searchHref(q, where, open, forms,
          mode, deep, spell),
        list: g.hits.map((x) => [x.name, x.line]) }));
    } catch (e) {}
  };
  const ctx = { q, where, parts, index,
    keys: f.keys, flat: similar };
  const names = nameList(q, parts, about.names,
    about.titles);
  const common = f.common.length ? h("p",
    { class: "hint" },
    f.common.map(([w, n]) => w + " ("
      + t("s.lines", n) + ")").join(", "),
    f.spelled.length ? t("s.common")
      : t("s.common1")) : null;
  // a name found and no line: the names alone
  const none = SEARCH_IN.every((w) => !counts[w]);
  if (!f.spelled.length || (names && none)) {
    show(...head, names, common);
    return;
  }
  const filters = h("div", { class: "filters" },
    ...SEARCH_IN.map((w) =>
      h("a", { href: searchHref(q, w, null, forms, mode,
        deep, spell),
        "aria-current": w === where ? "page" : null },
      searchInName(w) + " · " + nf(counts[w]))));
  // search the forms of the word too: a tick box
  const formBar = h("div", { class: "s-forms" },
    h("a", { href: searchHref(q, where, null, !forms,
      mode, deep, spell), role: "checkbox", "aria-checked": String(forms),
      class: "tickbox" },
    h("span", { class: "box" }, icon(ICONS.tick)),
    t("s.forms")));
  // each spelling found, and in how many lines; for
  // the words found in more than one
  const spells = new Map();
  const g0 = spell ? shape(where, "") : g;
  for (const [, , got] of f.spelled) {
    const one = new Map();
    for (const x of g0.hits) {
      const here = new Set(x.ids.flatMap((id) =>
        got.get(id) || []));
      for (const s of here) {
        one.set(s, (one.get(s) || 0) + 1);
      }
    }
    if (one.size > 1) {
      for (const [s, n] of one) spells.set(s, n);
    }
  }
  const spelling = spells.size ? h("p",
    { class: "s-opts" },
    h("span", {}, t("s.spelled")),
    ...[...spells].sort((x, y) => y[1] - x[1])
      .slice(0, SPELLS).map(([s, n]) => h("a",
        { class: "chip", role: "button",
          "aria-pressed": String(s === spell),
          href: searchHref(q, where, null, forms, mode,
            deep, s === spell ? "" : s) },
        h("b", {}, s), " " + nf(n)))) : null;
  const nb = similar
    ? new Set(g.hits.map((x) => x.b)).size
    : g.authors.reduce((n, a) => n + a.books.length, 0);
  const na = similar
    ? new Set(g.hits.map((x) => x.a)).size
    : g.authors.length;
  const all = g.authors.length > 1 && btn(
    t("s.open"), () => {
      const on = open.size < g.authors.length;
      for (const a of g.authors) {
        const id = parts.authors[a.a][0];
        if (on) open.add(id);
        else open.delete(id);
      }
      draw();
    }, { class: "link-btn s-open" });
  const list = h("ul", { class: "s-authors" });
  // an author folded or not, in the address too, so
  // that back from the reader finds it the same
  const draw = () => {
    history.replaceState(history.state, "",
      pathOf(searchHref(q, where, open, forms, mode,
        deep, spell)));
    remember();
    if (all) {
      all.textContent = open.size >= g.authors.length
        ? t("s.close") : t("s.open");
    }
    list.replaceChildren(...g.authors.map((a) => {
      const [id, name] = parts.authors[a.a];
      const on = open.has(id) || g.authors.length === 1;
      const row = h("button", { type: "button",
        class: "s-auth", "aria-expanded": String(on) },
      icon(ICONS.fold, "chev"),
      h("span", { class: "s-name", lang: "hy" },
        name),
      h("span", { class: "meta" }, t("s.lines", a.lines)
        + (a.books.length > 1 ? " · "
          + t("s.books", a.books.length) : "")));
      row.addEventListener("click", () => {
        if (open.has(id)) open.delete(id);
        else open.add(id);
        draw();
      });
      return h("li", { class: on ? "on" : null },
        h("div", { class: "s-head" }, row,
          authorInfoBtn(id, name)),
        on ? authorBooks(a, ctx) : null);
    }));
  };
  if (!similar) draw();
  // Similar or All words, for 2 to SIM_MAX words
  const modes = f.kind !== "phrase"
    && parseQuery(q).words.length >= 2
    ? h("div", { class: "filters s-modes" },
      ...["similar", "all"].map((m) =>
        h("a", { href: searchHref(q, where, null, forms,
          m, false, spell), "aria-current": m === mode ? "page"
          : null }, t("s." + (m === "all" ? "mall"
          : "msim"))))) : null;
  // what was read instead of what was typed
  const near = f.near.length ? h("p", { class: "s-opts" },
    h("span", {}, t("s.near")),
    ...f.near.map(([w, ks]) => h("span",
      { class: "chip" }, w + " → ",
      h("b", {}, ks.join(" · "))))) : null;
  // lines were left unread: read more, if not yet
  const phrase = f.kind === "phrase";
  const deeper = f.cut && !deep && f.read
    ? h("a", { class: "s-deeper", href: searchHref(q,
      where, open, forms, mode, true, spell) },
    t("s.deeper", phrase ? PHRASE_DEEP : RANK_DEEP))
    : null;
  const note = h("div", {},
    ...[phrase ? t("s.phrase") : "",
      f.cut ? t(phrase ? "s.cutp" : "s.cut", f.read,
        f.cut) : "",
      f.first ? t("s.first", f.first) : "",
      f.missing.length ? t("s.missing") + " "
        + f.missing.join(", ") : ""]
      .filter(Boolean).map((x) => h("p",
        { class: "hint" }, x)), deeper);
  show(...head, names,
    names ? h("h2", { class: "s-head2" },
      t("s.found")) : null,
    h("p", { class: "s-sum" },
      h("span", {}, t("s.lines", g.hits.length)
        + " · " + t("s.authors", na)
        + " · " + t("s.books", nb)), all || null),
    filters, modes, f.kind === "phrase" ? null : formBar,
    near, spelling, note,
    common,
    g.hits.length ? (similar ? ranking(g.hits, ctx)
      : list) : h("p", { class: "sub" },
      f.lines.length ? t("s.notin") : t("s.none")));
}
