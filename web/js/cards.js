// nx-gir web: the author and book cards (the scroll
// button) and the Reference page (#/reference).
// Part of app.js, split (notes/app-js-split.md).
"use strict";

// -- about an author: the scroll button beside an
// author's name opens a card (authors/, read by
// nxgir_authors.py; /api/authors, /api/author) --

// the words of the card, by language
const AUTHOR_UI = {
  hy: { about: "Հեղինակի մասին", close: "Փակել",
    book: "Գրքի մասին",
    source: "Աղբյուր՝ ",
    machine: "Նկարագրությունը պատրաստել է Claude-ը․ դեռ ստուգված չէ" },
  en: { about: "About the author", close: "Close",
    book: "About the book",
    source: "Source: ",
    machine: "Written by Claude, not yet reviewed" },
  ru: { about: "Об авторе", close: "Закрыть",
    book: "О книге",
    source: "Источник: ",
    machine: "Написано Claude, ещё не проверено" },
};
const LANG_LABEL = { hy: "Հայ", en: "Eng", ru: "Рус" };

// the authors written about, asked once: their ids
// and their names in each language
let authorData = null;
function authorsAbout() {
  if (!authorData) {
    authorData = api("authors")
      .catch(() => ({ authors: [], names: {},
        books: [], titles: {} }));
  }
  return authorData;
}
function knownAuthors() {
  return authorsAbout().then((d) =>
    new Set(d.authors));
}
function knownBooks() {
  return authorsAbout().then((d) =>
    new Set(d.books || []));
}

// the scroll button for an author's id (its folder
// in grabar/); hidden until the author is known to
// have a card. show, if given, is shown with it.
function authorInfoBtn(id, name, show) {
  const b = h("button", { type: "button",
    class: "info-btn", hidden: "",
    title: AUTHOR_UI.hy.about,
    "aria-label": AUTHOR_UI.hy.about + "՝ " + name },
  icon(ICONS.scroll));
  b.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    authorInfo(id);
  });
  knownAuthors().then((ids) => {
    if (!ids.has(id)) return;
    b.hidden = false;
    if (show) show.hidden = false;
  });
  return b;
}

// the "i" that opens a book's card: a letter in a
// small round badge
function infoMark() {
  return h("span", { class: "info-i" }, "i");
}

// a book's row of the Library in its li: the i on
// its cover's corner opens the card about the book
// (authors/<author>/<book>.LANG.md), once it is known to have one; a
// file of a grouped book (the Bible's Gospels) has
// the card of its group (bible/new-testament)
function bookItem(b, row, ...more) {
  const li = h("li", {}, row, ...more);
  knownBooks().then((ids) => {
    const group = b.id.split("/").slice(0, 2)
      .join("/");
    const id = ids.has(b.id) ? b.id
      : ids.has(group) ? group : "";
    if (!id) return;
    const ui = AUTHOR_UI.hy;
    const k = h("button", { type: "button",
      class: "book-info", title: ui.book,
      "aria-label": ui.book + "՝ " + b.name },
    infoMark());
    k.addEventListener("click", (e) => {
      e.preventDefault();
      bookInfo(id);
    });
    li.classList.add("has-card");
    li.prepend(k);
  });
  return li;
}

// the language of an author's or book's card: the
// site's, else English, else the first it has
function authorLang(a) {
  const has = a.versions.map((v) => v.lang);
  return [LANG, "en"]
    .find((l) => has.includes(l)) || has[0];
}

// the card about an author (a dialog: ×, Esc, a
// click outside it or on a link shuts it)
async function authorInfo(id) {
  let a;
  try {
    a = await api("author?id=" + encodeURIComponent(id));
  } catch (e) {
    return;
  }
  infoCard(a);
}

// the card about a book: as an author's, the time
// of writing and what it is in place of the years
// and the role
async function bookInfo(id) {
  let a;
  try {
    a = await api("book-info?id="
      + encodeURIComponent(id));
  } catch (e) {
    return;
  }
  infoCard({ ...a, versions: a.versions.map((v) =>
    ({ ...v, years: v.written, role: v.kind })) });
}

// the dialog of an author's or a book's card
function infoCard(a) {
  const card = h("div", { class: "ai-card" });
  const box = h("dialog", { class: "author-info" },
    card);
  const close = () => {
    box.close();
    box.remove();
  };
  const draw = (lang) => {
    const v = a.versions.find((x) => x.lang === lang);
    const ui = AUTHOR_UI[lang] || AUTHOR_UI.en;
    const shut = h("button", { type: "button",
      class: "shut", "aria-label": ui.close }, "×");
    shut.addEventListener("click", close);
    const links = [
      ...a.places.map((p) => h("a", {
        href: "#/map/" + enc(p.id) },
      icon(ICONS.pin), p[lang] || p.hy)),
    ];
    if (a.post) {
      links.push(h("a", { href: "#/blog/"
        + enc(a.post.slug) }, icon(ICONS.pen),
      a.post.titles[lang] || a.post.titles.hy
        || Object.values(a.post.titles)[0]));
    }
    const note = [v.source ? ui.source + v.source
      : null, a.status === "machine" ? ui.machine
      : null].filter(Boolean).join(" · ");
    card.setAttribute("lang", lang);
    // replaceChildren() would show a null as "null"
    card.replaceChildren(...[shut,
      h("div", { class: "ai-head" },
        a.face ? h("img", { src: a.face, alt: "",
          class: "ai-face" }) : null,
        h("div", {},
          h("h2", {}, v.name),
          v.years ? h("p", { class: "ai-years" },
            v.years) : null,
          v.role ? h("p", { class: "ai-role" },
            v.role) : null)),
      ...v.text.map((t) => h("p", {}, t)),
      links.length ? h("div", { class: "ai-links" },
        ...links) : null,
      note ? h("p", { class: "ai-src" }, note)
        : null].filter(Boolean));
    for (const l of card.querySelectorAll("a")) {
      l.addEventListener("click", close);
    }
  };
  draw(authorLang(a));
  box.addEventListener("click", (e) => {
    if (e.target === box) close();
  });
  box.addEventListener("cancel", () => box.remove());
  document.body.append(box);
  box.showModal();
}

// -- the Reference: the book cards --

// the words of #/reference, in the language of the
// cards; age(n): a century, in Roman numerals
const CARDS_UI = {
  hy: { title: "Տեղեկատու", home: "← Գլխավոր",
    count: (b, a) => b + " գիրք · " + a + " հեղինակ",
    find: "Որոնել գիրք, հեղինակ կամ տեսակ…",
    read: "Կարդալ", more: "Ավելին",
    parts: (n) => n + " մաս", done: "թարգմանված",
    none: "Ոչինչ չգտնվեց։",
    library: "Ցանկով՝ Գրադարան →",
    tip: "Գրքերի մեջ տեքստ փնտրելու համար օգտվեք"
      + " ամբողջական որոնումից։",
    tipgo: "Բացել որոնումը",
    all: "Բոլորը", kind: "Տեսակ", ages: "Դար",
    age: (r) => r + " դ." },
  en: { title: "Reference", home: "← Home",
    count: (b, a) => b + " books · " + a + " authors",
    find: "Find a book, an author or a kind…",
    read: "Read", more: "More",
    parts: (n) => plural(n, "part"),
    done: "translated", none: "Nothing found.",
    library: "As a list: Library →",
    tip: "To search for text inside the books,"
      + " use the full search.",
    tipgo: "Open search",
    all: "All", kind: "Kind", ages: "Century",
    age: (r) => r + " c." },
  ru: { title: "Справочник", home: "← Главная",
    count: (b, a) => "Книг: " + b + " · авторов: " + a,
    find: "Найти книгу, автора или жанр…",
    read: "Читать", more: "Подробнее",
    parts: (n) => n + " ч.", done: "переведено",
    none: "Ничего не найдено.",
    library: "Списком: Библиотека →",
    tip: "Чтобы искать текст внутри книг,"
      + " используйте полный поиск.",
    tipgo: "Открыть поиск",
    all: "Все", kind: "Жанр", ages: "Век",
    age: (r) => r + " в." },
};

// a hue for each author, the same on every visit:
// the colored edge of its books' cards
function authorHue(id) {
  let k = 0;
  for (const c of id) k = (k * 31 + c.charCodeAt(0)) % 360;
  return k;
}

// one card of #/reference: what the book is and
// when it was written, its name (opens it), its
// authors, the first paragraph about it, its parts
// and how much is translated; More opens the whole
// card. On a phone it is a low banner (style.css).
function bookCard(c, ui) {
  const who = c.authors[c.authors.length - 1];
  const meta = h("span", { class: "bc-meta" });
  if (c.parts > 1) {
    meta.append(h("span", {}, ui.parts(c.parts)));
  }
  if (c.done) {
    meta.append(h("span", { class: "done" },
      c.done === c.parts ? ui.done
        : ui.done + " " + c.done + "/" + c.parts));
  }
  const more = btn(ui.more, () => bookInfo(c.id),
    { class: "icon-btn bc-more" });
  const el = h("li", { class: "bcard",
    lang: c.lang },
  h("p", { class: "bc-top" },
    h("span", { class: "bc-kind" }, c.kind),
    c.written ? h("span", { class: "bc-when" },
      c.written) : null),
  h("h2", {}, h("a", { href: c.to }, c.name)),
  c.lang !== "hy" ? h("p", { class: "bc-hy",
    lang: "hy" }, c.short) : null,
  h("p", { class: "bc-by", lang: c.lang },
    ...authorNames(c.authors)),
  h("p", { class: "bc-lead" }, c.lead),
  h("div", { class: "bc-foot" }, meta, more,
    h("a", { class: "bc-read", href: c.to },
      ui.read)));
  el.style.setProperty("--hue",
    String(authorHue(who.id)));
  return el;
}

// a row of filter chips: [[value, label, count]],
// the one picked pressed, one with a count of 0
// off (null: no count); pick(value) on a click
function chipRow(name, items, now, pick) {
  return h("div", { class: "filters outline bc-chips",
    role: "group", "aria-label": name },
  items.map(([v, label, n]) => {
    const b = h("button", { type: "button",
      "aria-pressed": String(v === now),
      disabled: n === 0 && v !== now ? "" : null },
    label, n != null ? h("span", { class: "count" },
      String(n)) : null);
    b.addEventListener("click", () => pick(v));
    return b;
  }));
}

// #/reference: every book written about (authors/),
// a card each, in the Library's order, in the
// language of the site. The chips keep the books of one
// kind (GROUPS in nxgir_authors.py) or century, and
// the find box those whose name, authors, kind or
// time have its words.
async function referencePage() {
  let lang = LANG;
  if (!(lang in CARDS_UI)) lang = "hy";
  let data = await api("book-cards?lang=" + lang);
  let q = "";
  let kind = "";
  let age = 0;
  const grid = h("ul", { class: "bcards" });
  const none = h("p", { class: "empty", hidden: "" });
  const input = h("input", { type: "search",
    name: "find", enterkeyhint: "search",
    autocomplete: "off", autocapitalize: "off",
    spellcheck: "false" });
  const head = h("div", { class: "bc-head" });
  const chips = h("div", { class: "bc-filters" });
  const filter = () => {
    const fits = q ? nameFits(q) : null;
    let n = 0;
    data.books.forEach((c, i) => {
      const words = [c.name, c.short, c.kind,
        c.written, ...c.authors.map((p) => p.name)];
      const on = (!kind || c.group === kind)
        && (!age || c.century === age)
        && (!fits || words.some(fits));
      grid.children[i].hidden = !on;
      if (on) n += 1;
    });
    none.hidden = n > 0;
  };
  // the chips: the kinds and centuries the books
  // have, each with how many there are of it in the
  // century picked (or of the kind picked)
  const drawChips = () => {
    const ui = CARDS_UI[lang];
    const count = (f) => data.books.filter(f).length;
    const inAge = (c) => !age || c.century === age;
    const ofKind = (c) => !kind || c.group === kind;
    const kinds = data.groups
      .filter((g) => count((c) => c.group === g.id))
      .map((g) => [g.id, g.name,
        count((c) => c.group === g.id && inAge(c))]);
    const ages = [...new Set(data.books
      .map((c) => c.century).filter(Boolean))]
      .sort((a, b) => a - b)
      .map((k) => [k, ui.age(roman(k)),
        count((c) => c.century === k && ofKind(c))]);
    chips.replaceChildren(
      chipRow(ui.kind, [["", ui.all, null], ...kinds],
        kind, (v) => {
          kind = v;
          drawChips();
          filter();
        }),
      chipRow(ui.ages, [[0, ui.all, null], ...ages],
        age, (v) => {
          age = v;
          drawChips();
          filter();
        }));
  };
  const draw = () => {
    const ui = CARDS_UI[lang];
    document.title = ui.title + " · " + NAME;
    const n = new Set(data.books.map((c) =>
      c.authors[c.authors.length - 1].id)).size;
    input.placeholder = ui.find;
    input.setAttribute("aria-label", ui.find);
    none.textContent = ui.none;
    head.setAttribute("lang", lang);
    chips.setAttribute("lang", lang);
    head.replaceChildren(
      h("p", { class: "crumbs" },
        h("a", { href: "#/" }, ui.home)),
      h("h1", {}, ui.title),
      h("p", { class: "sub" },
        ui.count(data.books.length, n), " · ",
        h("a", { href: "#/library" }, ui.library)),
      tip(ui.tip + " ", h("a", { href: "#/search" },
        ui.tipgo + " →")));
    drawChips();
    grid.replaceChildren(
      ...data.books.map((c) => bookCard(c, ui)));
    for (const el of grid.querySelectorAll(
      ".bc-by")) watchNames(el);
    filter();
  };
  input.addEventListener("input", () => {
    q = input.value.trim();
    filter();
  });
  // the page's own find box, in place of the search
  // of the books (withSearch()), as the Library's
  const form = h("form", { class: "sbox",
    role: "search" }, icon(ICONS.search), input);
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    input.blur();
  });
  draw();
  show(h("div", { class: "search-wrap" }, form),
    head, chips, grid, none);
}

// the languages an announcement has: English, and
// Armenian in its hy, Russian in its ru (the same
// fields; links are the labels only)
function newsText(a, lang) {
  const x = lang !== "en" && a[lang];
  if (!x) return a;
  return { ...a, ...x,
    links: a.links.map(([, to], i) =>
      [x.links[i], to]) };
}

// one announcement, whole: #/news/<id>
function newsItem(a0, lang) {
  const a = newsText(a0, lang);
  const [main, ...more] = a.links;
  return h("article", { class: "news", lang },
    zoomable(a),
    h("p", { class: "sub" },
      h("time", { datetime: a.date },
        longDay(a.date, lang))),
    h("h2", { class: "news-title" }, a.title),
    h("p", { class: "lead" }, named(a.lead)),
    h("ul", { class: "features" },
      a.sections.map(([title, ...text]) =>
        h("li", {}, h("h2", {}, title),
          text.map((t) => h("p", {}, named(t)))))),
    h("figure", { class: "mission" },
      h("p", {}, a.ask)),
    h("p", { class: "cta" },
      h("a", { class: "cta-main", href: main[1] },
        main[0]),
      more.map(([label, to]) =>
        h("a", { href: to }, label))));
}

// #/news: narrow banners, newest first; #/news/<id>
// one announcement
// the language of the announcements: the site's
function newsLang() {
  return LANG;
}

function newsPage(id) {
  const one = id ? NEWS.find((a) => a.id === id)
    : null;
  if (id && !one) {
    throw new Error(t("err.news"));
  }
  const draw = () => {
    const lang = newsLang();
    const t = NEWS_UI[lang];
    document.title = (one ? newsText(one, lang).title
      + " · " : "") + t.title + " · " + NAME;
    show(
      h("p", { class: "crumbs", lang },
        h("a", { href: "#/" }, t.home),
        one ? [" · ", h("a", { href: "#/news" },
          t.title)] : null),
      one ? null : h("h1", { lang }, t.title),
      one ? newsItem(one, lang)
        : h("div", { class: "news-list" },
          NEWS.map((a) => newsBanner(a, lang))));
  };
  draw();
}
