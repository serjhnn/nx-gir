// nx-gir web: the Timeline (/timeline), Contribute
// (/contribute), About (/about) and the
// announcements (/news).
// Part of app.js, split (notes/app-js-split.md).
"use strict";

// -- timeline --

// the kinds of events: KINDS in nxgir_timeline.py
const KINDS = ["Start", "Books", "Translation",
  "Reader", "Dictionary", "Texts", "Site"];

// "2026-11-07" as a date at noon UTC, so the day
// is the same in every time zone
function isoDate(iso) {
  return new Date(iso + "T12:00:00Z");
}

// "2026-11-07": "7 Nov", or "7 Nov 2026" (the
// month in LANG)
function day(iso, year) {
  const d = isoDate(iso);
  return d.getUTCDate() + " " +
    t("months")[d.getUTCMonth()] +
    (year ? " " + d.getUTCFullYear() : "");
}

const MONTHS_HY = ["հունվարի", "փետրվարի",
  "մարտի", "ապրիլի", "մայիսի", "հունիսի",
  "հուլիսի", "օգոստոսի", "սեպտեմբերի",
  "հոկտեմբերի", "նոյեմբերի", "դեկտեմբերի"];

const MONTHS_RU = ["января", "февраля", "марта",
  "апреля", "мая", "июня", "июля", "августа",
  "сентября", "октября", "ноября", "декабря"];

// "2026-11-07" in lang, with the year
function longDay(iso, lang) {
  const d = isoDate(iso);
  const n = d.getUTCDate();
  const m = d.getUTCMonth();
  const y = d.getUTCFullYear();
  if (lang === "hy") {
    return y + " թ. " + MONTHS_HY[m] + " " + n;
  }
  if (lang === "ru") {
    return n + " " + MONTHS_RU[m] + " " + y;
  }
  return day(iso, true);
}

// -- shared with the blog (js/blog.js, loaded
// later) and the map --

// the languages of the posts: LANGS in
// nxgir_blog.py, with the page's own words
const BLOG = {
  hy: { name: "Հայերեն", title: "Բլոգ",
    sub: "Նախագրի նորություններն ու գրառումները",
    home: "← Գլխավոր", none: "Գրառումներ դեռ չկան։",
    read: "Կարդալ →", all: "Բոլորը" },
  en: { name: "English", title: "Blog",
    sub: "News and notes from nxGir",
    home: "← Home", none: "No posts yet.",
    read: "Read →", all: "All" },
  ru: { name: "Русский", title: "Блог",
    sub: "Новости и заметки nxGir",
    home: "← Главная", none: "Записей пока нет.",
    read: "Читать →", all: "Все" },
};

// the language of the blog's pages: the site's
function blogLang() {
  return LANG;
}

// a post's version in lang, or its first one
function version(p, lang) {
  return p.versions.find((v) => v.lang === lang)
    || p.versions[0];
}

// days from start to iso (or today), the first 1
function dayNo(start, iso) {
  const end = iso ? isoDate(iso)
    : isoDate(new Date().toISOString().slice(0, 10));
  return Math.round((end - isoDate(start)) /
    86400000) + 1;
}

// where an event's link goes (link_to() in
// nxgir_web.py), or ""
function eventHref(e) {
  if (e.to === "read") return "/read/" + enc(e.link);
  if (e.to === "folder") return folderHref(e.link);
  if (e.to === "url") return e.link;
  return "";
}

function eventLink(e) {
  const to = eventHref(e);
  if (!to) return null;
  const label = e.to === "url"
    ? e.link.replace(/^https:\/\//, "")
      .replace(/\/$/, "")
    : e.to === "read" ? t("read.go") : t("open.go");
  return h("p", { class: "links" },
    h("a", { href: to }, label));
}

function eventItem(e) {
  return h("li", { class: "ev" +
      (e.big ? " big" : ""), "data-kind": e.kind },
    h("h3", {},
      h("span", { class: "chip" },
        t("kind." + e.kind)),
      h("span", { lang: "en" }, named(e.title))),
    e.text ? h("p", { lang: "en" }, named(e.text))
      : null,
    eventLink(e));
}

// the events, newest first, under their days;
// only those of kind, if one is given
function eventList(data, kind) {
  const list = h("ol", { class: "tl" });
  let last = "";
  for (const e of data.events) {
    if (kind && e.kind !== kind) continue;
    if (e.date !== last) {
      last = e.date;
      list.append(h("li", { class: "day" },
        h("b", {}, day(e.date, true)),
        t("tl.day", dayNo(data.start, e.date))));
    }
    list.append(eventItem(e));
  }
  return list;
}

async function timelinePage() {
  // its meter is the Statistics page's
  const [data] = await Promise.all([api("timeline"),
    need("stats")]);
  document.title = t("nav.timeline") + " · " + NAME;
  const stat = (n, label) => h("div", {},
    h("b", {}, String(n)), h("span", {}, label));
  // a filter for each kind with more than one
  // event, in the order of KINDS
  const kinds = KINDS.filter((k) => data.events
    .filter((e) => e.kind === k).length > 1);
  let list = eventList(data, "");
  const filters = h("div", { class: "filters",
    role: "group", "aria-label": t("show") });
  for (const k of ["", ...kinds]) {
    const b = h("button", { type: "button",
      "aria-pressed": String(!k) },
    k ? t("kind." + k) : t("all"));
    b.addEventListener("click", () => {
      for (const o of filters.children) {
        o.setAttribute("aria-pressed",
          String(o === b));
      }
      const next = eventList(data, k);
      list.replaceWith(next);
      list = next;
    });
    filters.append(b);
  }
  show(
    h("p", { class: "crumbs" },
      h("a", { href: "/" }, t("home"))),
    h("h1", {}, t("nav.timeline")),
    h("p", { class: "sub" }, named(t("tl.sub"))),
    t("tl.en") ? h("p", { class: "sub" }, t("tl.en"))
      : null,
    data.start ? h("div", { class: "stats" },
      stat(dayNo(data.start), t("tl.days")),
      stat(data.books, t("tl.books")),
      stat(data.parts, t("tl.parts")))
      : null,
    // the same meter as on the Statistics page
    data.translation && data.translation.parts
      ? translationBlock(data.translation) : null,
    kinds.length > 1 ? filters : null,
    list,
    data.next.length ? h("section", {},
      h("h2", { class: "tl-next" }, t("tl.next")),
      h("ol", { class: "tl next" },
        data.next.map(eventItem))) : null,
    h("p", { class: "more-link" },
      h("a", { href: "/stats" }, t("tl.limits")))
  );
}

// -- contribute --

// /contribute: how to help. The translations
// need two kinds of work: first drafts made with
// AI for the parts not yet translated, and people
// who read the drafts beside the Grabar

// in each language
const WAYS = {
  en: [
    ["Read and review",
      "Every translation starts as a machine draft."
      + " It becomes a book only when someone who"
      + " knows Grabar reads it beside the original,"
      + " line by line, and corrects it.",
      "Open a part, press ⇆ Parallel, and read."
      + " Your name is shown above every part you"
      + " review."],
    ["Translate with AI",
      "Many parts have no translation yet. Make a"
      + " first draft into modern Armenian with an"
      + " AI model, one line for each Grabar line,"
      + " keeping the chapter lines as they are.",
      "A draft goes in as machine, and waits for"
      + " its first reader."],
    ["Bring texts and words",
      "Grabar books that are not here yet, words"
      + " missing from the glossary, abbreviations"
      + " from a printed source, and scans of old"
      + " prints to test with."],
  ],
  hy: [
    ["Կարդալ և ստուգել",
      "Յուրաքանչյուր թարգմանություն սկսվում է"
      + " մեքենայական սևագրից։ Այն գիրք է դառնում միայն"
      + " այն ժամանակ, երբ գրաբար իմացող մեկը կարդում է"
      + " այն բնագրի կողքին՝ տող առ տող, և ուղղում։",
      "Բացեք մի մաս, սեղմեք ⇆ Զուգահեռ և կարդացեք։ Ձեր"
      + " անունը կերևա ձեր ստուգած յուրաքանչյուր մասի"
      + " վերևում։"],
    ["Թարգմանել արհեստական բանականությամբ",
      "Շատ մասեր դեռ թարգմանություն չունեն։ Արհեստական"
      + " բանականության օգնությամբ պատրաստեք աշխարհաբար"
      + " առաջին սևագիրը՝ գրաբարի յուրաքանչյուր տողի"
      + " դիմաց մեկ տող, գլուխների տողերը թողնելով"
      + " անփոփոխ։",
      "Սևագիրը մտնում է որպես մեքենայական և սպասում է"
      + " իր առաջին ընթերցողին։"],
    ["Բերել տեքստեր և բառեր",
      "Գրաբար գրքեր, որոնք դեռ այստեղ չկան, բառարանում"
      + " պակասող բառեր, տպագիր աղբյուրից հապավումներ և"
      + " հին տպագրությունների պատկերներ՝ փորձարկելու"
      + " համար։"],
  ],
  ru: [
    ["Читать и проверять",
      "Каждый перевод начинается с машинного"
      + " черновика. Книгой он становится, только когда"
      + " человек, знающий грабар, прочтёт его рядом с"
      + " оригиналом, строка за строкой, и исправит.",
      "Откройте часть, нажмите ⇆ Параллельно и"
      + " читайте. Ваше имя будет указано над каждой"
      + " частью, которую вы проверите."],
    ["Переводить с ИИ",
      "У многих частей ещё нет перевода. Сделайте с"
      + " помощью модели ИИ первый черновик на"
      + " современный армянский — по строке на каждую"
      + " строку грабара, оставляя строки глав как есть.",
      "Черновик добавляется как машинный и ждёт своего"
      + " первого читателя."],
    ["Приносить тексты и слова",
      "Книги на грабаре, которых здесь ещё нет, слова,"
      + " которых не хватает в словаре, сокращения из"
      + " печатного источника и сканы старых изданий для"
      + " проверки."],
  ],
};

// the ways to contribute, as a table: where you are,
// how it goes, and the guide for it
const WAY_ROWS = [
  ["mobile", "/blog/chatgpt-pull-request"],
  ["pc", "/blog/pc-pull-request"],
];

function waysTable() {
  const row = ([id, href]) => h("tr", {},
    h("th", { scope: "row" }, t("co.w." + id)),
    h("td", {}, h("p", {}, t("co.w." + id + ".how")),
      h("a", { href }, t("co.w." + id + ".go"))));
  return h("section", { class: "ways" },
    h("h2", {}, t("co.ways")),
    h("div", { class: "table-wrap" },
      h("table", {},
        h("thead", {}, h("tr", {},
          h("th", { scope: "col" }, t("co.ways.where")),
          h("th", { scope: "col" }, t("co.ways.how")))),
        h("tbody", {}, WAY_ROWS.map(row)))));
}

function contributePage() {
  document.title = t("co.title") + " · " + NAME;
  const list = h("ul", { class: "features" },
    (WAYS[LANG] || WAYS.en).map(([title, ...text]) =>
      h("li", {}, h("h2", {}, title),
        text.map((x) => h("p", {}, x)))));
  show(
    h("p", { class: "crumbs" },
      h("a", { href: "/" }, t("home"))),
    h("figure", { class: "hero" },
      h("img", { src: "contribute.jpg",
        width: "1200", height: "675",
        alt: t("co.alt") }),
      h("figcaption", { class: "mission" },
        h("p", {}, t("co.mission")))),
    h("h1", {}, t("co.title")),
    h("p", { class: "sub" }, named(t("co.sub"))),
    list,
    waysTable(),
    h("p", { class: "cta" },
      h("a", { href: REPO }, t("co.gh"))),
    h("p", { class: "sub" }, t("co.lic1"),
      h("a", { href: BY_SA, rel: "license" },
        "CC BY-SA 4.0"), t("co.lic2")));
}

// -- about --

// /about: the project and its author
const AUTHOR_URL = "https://github.com/serjhnn";
const INSTAGRAM = "https://www.instagram.com/srg77.h";

// the contact rows: [key, icon, handle, link]
function contactRows() {
  return [
    ["email", "mail", mail(), null],
    ["github", "branch", "serjhnn", AUTHOR_URL],
    ["instagram", "camera", "srg77.h", INSTAGRAM],
  ];
}

// the contact tiles: an icon, a label, the handle
function contactTable() {
  const tile = (r) => h("li", {},
    icon(ICONS[r[1]]),
    h("small", {}, t("ct." + r[0])),
    r[3] ? h("a", { href: r[3], rel: "noopener me" },
      r[2]) : r[2]);
  return h("section", { class: "contact" },
    h("h2", {}, t("ab.author.h")),
    h("p", {}, named(t("ab.author.t"))),
    h("ul", {}, contactRows().map(tile)));
}

// Write to us: a message straight from the page
// (sendMessage() in js/core.js), with no account
// and no mail program; on the published site only
// (ACCOUNTS), else null. The field "website" is
// hidden from people (.msg-hp): a program that
// fills every field fills it, and is told its
// message went, though it did not.
function messageForm() {
  if (!ACCOUNTS) return null;
  const text = h("textarea", { rows: "5",
    maxlength: String(MSG_MAX.text), required: "" });
  const name = h("input", { type: "text",
    maxlength: String(MSG_MAX.name),
    autocomplete: "name" });
  const reply = h("input", { type: "text",
    maxlength: String(MSG_MAX.reply),
    autocomplete: "email" });
  const trap = h("input", { type: "text",
    name: "website", tabindex: "-1",
    autocomplete: "off" });
  const send = h("button", { type: "submit",
    class: "cta-main" }, t("msg.send"));
  const said = h("p", { class: "msg-said",
    role: "status" });
  const label = (key, el) => h("label",
    { class: "rep-label" }, t(key), el);
  const form = h("form", { class: "msg-form" },
    label("msg.text", text),
    label("msg.name", name),
    label("msg.reply", reply),
    h("label", { class: "msg-hp",
      "aria-hidden": "true" }, "website", trap),
    h("p", { class: "cta" }, send),
    said);
  const box = h("section", { class: "msg" },
    h("h2", {}, t("msg.h")),
    h("p", {}, t("msg.sub")),
    form);
  const done = () => {
    const again = h("button", { type: "button",
      class: "icon-btn" }, t("msg.again"));
    again.addEventListener("click", () => {
      text.value = "";
      said.replaceChildren();
      box.replaceChild(form, thanks);
      text.focus();
    });
    const thanks = h("div", { class: "msg-done",
      role: "status" },
    h("p", {}, t("msg.thanks")), again);
    box.replaceChild(thanks, form);
  };
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!text.value.trim()) {
      said.textContent = t("msg.empty");
      text.focus();
      return;
    }
    if (trap.value) {
      done();
      return;
    }
    send.disabled = true;
    said.textContent = t("msg.sending");
    const ok = await sendMessage({
      text: text.value, name: name.value,
      reply: reply.value, kind: "msg",
      page: location.pathname });
    send.disabled = false;
    if (ok) done();
    else said.replaceChildren(t("msg.fail"), mail(),
      t("dot"));
  });
  return box;
}

function aboutPage(at) {
  document.title = t("ab.title") + " · " + NAME;
  const contacts = contactTable();
  const jump = h("button", {
    type: "button", class: "cta-main" }, t("ab.jump"));
  jump.addEventListener("click", () =>
    contacts.scrollIntoView(
      { behavior: "smooth", block: "start" }));
  const part = (k) => h("li", {},
    h("h2", {}, t("ab." + k + ".h")),
    h("p", {}, named(t("ab." + k + ".t"))),
    k === "privacy" ? h("p", {},
      h("a", { href: "/privacy" },
        t("ab.privacy.more"))) : null);
  show(
    h("p", { class: "crumbs" },
      h("a", { href: "/" }, t("home"))),
    h("h1", {}, t("ab.title")),
    h("p", { class: "sub" }, named(t("ab.sub"))),
    h("p", { class: "cta" }, jump),
    devBanner(),
    h("ul", { class: "features" },
      ["what", "name", "do", "open",
        "privacy"].map(part)),
    h("p", { class: "cta" },
      h("a", { class: "cta-main", href: "/contribute" },
        t("foot.join")),
      h("a", { href: REPO }, t("co.gh"))),
    contacts,
    messageForm());
  // from the footer: straight to the contacts
  if (at === "contacts") contacts.scrollIntoView();
}

// /privacy: what the site and the app keep about
// the reader (Google Play asks for this page); the
// site's part is the About page's "Your data"
function privacyPage() {
  document.title = t("pv.title") + " · " + NAME;
  const text = (k) => k === "site"
    ? t("ab.privacy.t") : t("pv." + k + ".t");
  const part = (k) => h("li", {},
    h("h2", {}, t("pv." + k + ".h")),
    h("p", {}, named(text(k))));
  show(
    h("p", { class: "crumbs" },
      h("a", { href: "/" }, t("home"))),
    h("h1", {}, t("pv.title")),
    h("p", { class: "sub" }, named(t("pv.sub"))),
    h("ul", { class: "features" },
      ["app", "site", "other", "delete",
        "change"].map(part)),
    contactTable());
}

// -- announcements --

// /news: what is new on the shelf, newest first.
// Each: a date, a picture, a title, a lead,
// sections [heading, paragraphs...], links
// [label, href] (the first the main one), and the
// two lines of its banner (on this page), over
// face, a crop of the picture. card: its book on
// the home page's News shelf (bannerShelf() in
// js/home.js): pic, a picture in colour, cut to a
// cover at "at" (an object-position), free of
// words drawn on it; or books, the ids of books
// whose covers it shows. Without one, face
const SMBAT = "/b/grabar/smbat-sparapet/";

const ZENOB = "/b/grabar/hovhan-mamikonean/";

// the words of the page itself, by language
const NEWS_UI = {
  hy: { home: "Գլխավոր", title: "Հայտարարություններ",
    read: "Կարդալ →", book: "Կարդալ գիրքը →" },
  en: { home: "Home", title: "Announcements",
    read: "Read →", book: "Read the book →" },
  ru: { home: "Главная", title: "Объявления",
    read: "Читать →", book: "Читать книгу →" },
};

const NEWS = [{
  id: "new-translations",
  book: "/read/grabar/eznik-koghbatsi/"
    + "1-yeghts-aghandots/01.txt",
  bookText: {
    hy: "Կարդալ «Եղծ աղանդոցը» →",
    en: "Read Eghts aghandots →",
    ru: "Читать «Եղծ աղանդոց» →",
  },
  date: "2026-12-01",
  img: "new-translations.jpg",
  face: "new-translations-face.jpg",
  card: { books: ["eznik-koghbatsi/1-yeghts-aghandots",
    "davit-anyaght/4-storogutyun",
    "grigor-magistros/1-tghter"] },
  alt: "A lettered plate on yellowed paper: New "
    + "translations, the names of Eznik Koghbatsi, David "
    + "the Invincible and Grigor Magistros, and the "
    + "centuries 5th to 11th, with mountains faintly "
    + "drawn at the right",
  title: "New translations on the shelf",
  lead: "Three authors and their books are now in modern "
    + "Armenian, line by line beside the Grabar: Eznik "
    + "Koghbatsi's Eghts aghandots (Եղծ աղանդոց), David "
    + "the Invincible's three commentaries on logic, and "
    + "the first two parts of Grigor Magistros' Letters "
    + "(Թղթեր). They are first drafts, made with AI, and "
    + "wait for readers who know Grabar to check them.",
  banner: [
    "Նոր թարգմանություններ",
    "Եզնիկ, Դավիթ Անհաղթ և Գրիգոր Մագիստրոս. գրքերը "
    + "գրադարանում են",
  ],
  banner_en: [
    "New translations",
    "Eznik, David the Invincible and Grigor Magistros: in "
    + "the Library",
  ],
  banner_ru: [
    "Новые переводы",
    "Езник, Давид Непобедимый и Григор Магистрос: книги в "
    + "библиотеке",
  ],
  sections: [
      ["Eznik Koghbatsi: Refutation of the Sects",
        "Eznik (c. 380–450) was born in the village of "
        + "Kolb in Ayrarat. A pupil of Sahak Partev and "
        + "Mesrop Mashtots, he was sent to Edessa and "
        + "Constantinople to bring back Greek and Syriac "
        + "manuscripts, and he took part in translating "
        + "the Bible. He is probably the bishop of "
        + "Bagrevand who came to the Synod of Artashat in "
        + "449.",
        "His one surviving work, Eghts aghandots (Եղծ "
        + "աղանդոց, 441–449), has four books: against the "
        + "pagans, against the religion of the Persians "
        + "(Zurvanism), against the Greek philosophers "
        + "and against Marcion. It is one of the finest "
        + "examples of the Grabar of the Golden Age. Both "
        + "parts are translated, 2,042 and 904 lines."],
      ["David the Invincible: three commentaries",
        "David (6th century) was a Neoplatonic "
        + "philosopher who studied under Olympiodorus in "
        + "Alexandria. Armenian tradition makes him a "
        + "native of Taron and explains his name by his "
        + "skill in argument. His works were written in "
        + "Greek and survive in Armenian: handbooks by "
        + "which Armenian schools learned logic for "
        + "centuries.",
        "Three commentaries are translated: on "
        + "Aristotle's Analytics, the book on the "
        + "syllogism, in fourteen lectures (its Greek "
        + "original is lost); on Porphyry's Isagoge, "
        + "which explains genus, species, difference, "
        + "property and accident, in twenty-nine "
        + "lectures; and on Aristotle's Categories, the "
        + "ten kinds of things that can be said of a "
        + "subject, in two parts (it is ascribed to "
        + "David, and scholars also link it with Elias). "
        + "Digilib numbers the units of these texts, and "
        + "each unit has its translation on a line of its "
        + "own."],
      ["Grigor Magistros: Letters",
        "Grigor Magistros (c. 990–1058) was a prince of "
        + "the Pahlavuni family, educated in Ani. He "
        + "stood by King Gagik II; after Byzantium "
        + "annexed the Bagratid kingdom he served the "
        + "empire as duke of Mesopotamia. He knew Greek "
        + "and Syriac, gathered manuscripts, among them "
        + "the works of Anania Shirakatsi, and translated "
        + "Plato's Timaeus and Phaedo, which are lost.",
        "His Letters, to Catholicos Petros, to bishops, "
        + "to the brethren of monasteries and to a Greek "
        + "scribe, are written in a learned, ornate style "
        + "and are an important source on Armenia in the "
        + "years when Byzantium annexed the kingdom. The "
        + "first two parts are translated (960 and 722 "
        + "lines, 69 of the 88 sections); the third "
        + "waits."],
      ["Read them",
        "Every Grabar line has its modern Armenian "
        + "translation beside it, and every word is open "
        + "to look up. Each book has a card, opened by "
        + "the scroll button beside its name in the "
        + "Library, with a short note on the work. The "
        + "translations are first drafts, made with AI: "
        + "they wait for readers who know Grabar to check "
        + "them."],
  ],
  links: [
    ["Read Eghts aghandots",
      "/b/grabar/eznik-koghbatsi/1-yeghts-aghandots"],
    ["David: Analytics",
      "/b/grabar/davit-anyaght/2-verlutsakan"],
    ["David: Isagoge",
      "/b/grabar/davit-anyaght/3-nerazutyun"],
    ["David: Categories",
      "/b/grabar/davit-anyaght/4-storogutyun"],
    ["Read the Letters",
      "/b/grabar/grigor-magistros/1-tghter"],
    ["Help review the translations",
      "/contribute"],
  ],
  ask: "Which book of the Grabar would you like to see "
    + "translated next?",
  hy: {
    alt: "Դեղնած թղթի վրա գրված ցուցանակ․ «Նոր "
      + "թարգմանություններ», Եզնիկ Կողբացու, Դավիթ "
      + "Անհաղթի և Գրիգոր Մագիստրոսի անունները, V–XI "
      + "դարեր, աջից՝ թեթև գծված լեռներ",
    title: "Նոր թարգմանություններ գրադարանում",
    lead: "Երեք հեղինակի գրքեր այժմ կան աշխարհաբար՝ "
      + "գրաբարի տողերի կողքին․ Եզնիկ Կողբացու «Եղծ "
      + "աղանդոց»-ը, Դավիթ Անհաղթի տրամաբանական երեք "
      + "մեկնությունները և Գրիգոր Մագիստրոսի «Թղթերի» "
      + "առաջին երկու մասը։ Դրանք նախնական տարբերակներ "
      + "են՝ պատրաստված արհեստական բանականությամբ, և "
      + "սպասում են գրաբար իմացող ընթերցողների ստուգմանը։",
    sections: [
        ["Եզնիկ Կողբացի․ «Եղծ աղանդոց»",
          "Եզնիկը (մոտ 380–450) ծնվել է Այրարատի Կողբ "
          + "գյուղում։ Սահակ Պարթևի և Մեսրոպ Մաշտոցի "
          + "աշակերտ էր. նրան ուղարկեցին Եդեսիա և "
          + "Կոստանդնուպոլիս՝ հունարեն ու ասորերեն "
          + "ձեռագրեր բերելու, և նա մասնակցեց Աստվածաշնչի "
          + "թարգմանությանը։ Հավանաբար նա է Բագրևանդի "
          + "եպիսկոպոսը, որ 449 թվականին մասնակցեց "
          + "Արտաշատի ժողովին։",
          "Նրա միակ պահպանված երկը՝ «Եղծ աղանդոցը» "
          + "(441–449), չորս գիրք է․ ընդդեմ հեթանոսների, "
          + "ընդդեմ պարսիկների կրոնի (զրվանականություն), "
          + "ընդդեմ հույն փիլիսոփաների և ընդդեմ Մարկիոնի։ "
          + "Այն Ոսկե դարի գրաբարի լավագույն նմուշներից "
          + "է։ Երկու մասն էլ թարգմանված է՝ 2042 և 904 "
          + "տող։"],
        ["Դավիթ Անհաղթ․ երեք մեկնություն",
          "Դավիթը (VI դար) նոր պլատոնական փիլիսոփա էր և "
          + "սովորել է Ալեքսանդրիայում՝ Օլիմպիոդորոսի "
          + "մոտ։ Հայկական ավանդությունը նրան համարում է "
          + "տարոնցի և «Անհաղթ» մականունը բացատրում է "
          + "վիճաբանության մեջ նրա հմտությամբ։ Նրա երկերը "
          + "գրվել են հունարեն և պահպանվել են հայերենով․ "
          + "դրանք ձեռնարկներ են, որոնցով հայ դպրոցները "
          + "դարեր շարունակ սովորում էին տրամաբանություն։",
          "Թարգմանված են երեք մեկնություն․ Արիստոտելի "
          + "«Վերլուծականների» (սիլոգիզմի մասին գիրքը, "
          + "տասնչորս դասախոսություն, հունարեն բնագիրը "
          + "կորել է)․ Պորփյուրի «Ներածության» (սեռ, "
          + "տեսակ, տարբերություն, հատուկ և պատահական "
          + "հատկանիշ, քսանինը դասախոսություն)․ և "
          + "Արիստոտելի «Ստորոգությունների» (ստորոգվող "
          + "բաների տասը տեսակը, երկու մաս. այն "
          + "վերագրվում է Դավթին, գիտնականները կապում են "
          + "նաև Եղիայի հետ)։ Դիգիլիբը համարակալում է այս "
          + "տեքստերի միավորները, և յուրաքանչյուր միավորի "
          + "թարգմանությունն առանձին տողում է։"],
        ["Գրիգոր Մագիստրոս․ «Թղթեր»",
          "Գրիգոր Մագիստրոսը (մոտ 990–1058) Պահլավունի "
          + "իշխանական տան զավակ էր, կրթվել է Անիում։ Նա "
          + "կանգնած էր Գագիկ Բ թագավորի կողքին․ երբ "
          + "Բյուզանդիան միացրեց Բագրատունյաց "
          + "թագավորությունը, ծառայեց կայսրությանը որպես "
          + "Միջագետքի դուքս։ Գիտեր հունարեն և ասորերեն, "
          + "հավաքում էր ձեռագրեր (այդ թվում՝ Անանիա "
          + "Շիրակացու երկերը) և թարգմանել է Պլատոնի "
          + "«Տիմեոսը» և «Փեդոնը», որոնք կորել են։",
          "Նրա «Թղթերը»՝ Պետրոս կաթողիկոսին, "
          + "եպիսկոպոսներին, վանքերի եղբայրներին, հույն "
          + "դպրին, գրված են գիտնական, զարդարուն ոճով և "
          + "կարևոր աղբյուր են Հայաստանի մասին այն "
          + "տարիներին, երբ Բյուզանդիան միացրեց "
          + "թագավորությունը։ Թարգմանված են առաջին երկու "
          + "մասը (960 և 722 տող, 88 հատվածից 69-ը)․ "
          + "երրորդը սպասում է։"],
        ["Կարդացե՛ք",
          "Գրաբարի յուրաքանչյուր տողի կողքին՝ աշխարհաբար "
          + "թարգմանությունը, և յուրաքանչյուր բառ կարելի "
          + "է որոնել։ Ամեն գիրք քարտ ունի՝ Գրադարանում "
          + "անվան կողքի մագաղաթի կոճակով, կարճ "
          + "նկարագրությամբ։ Թարգմանությունները նախնական "
          + "տարբերակներ են՝ պատրաստված արհեստական "
          + "բանականությամբ, և սպասում են գրաբար իմացող "
          + "ընթերցողների ստուգմանը։"],
    ],
    links: [
      "Կարդալ «Եղծ աղանդոցը»",
      "Դավիթ․ «Վերլուծականներ»",
      "Դավիթ․ «Ներածություն»",
      "Դավիթ․ «Ստորոգություններ»",
      "Կարդալ «Թղթերը»",
      "Օգնել թարգմանությունների ստուգմանը",
    ],
    ask: "Գրաբարի ո՞ր գրքի թարգմանությունը կուզեիք տեսնել "
      + "հաջորդը։",
  },
  ru: {
    alt: "Надпись на пожелтевшей бумаге: «Новые "
      + "переводы», имена Езника Кохбаци, Давида "
      + "Непобедимого и Григора Магистроса, V–XI века, "
      + "справа слабо прорисованы горы",
    title: "Новые переводы в библиотеке",
    lead: "Книги трёх авторов теперь есть на современном "
      + "армянском, строка в строку рядом с грабаром: "
      + "«Опровержение ересей» (Եղծ աղանդոց) Езника "
      + "Кохбаци, три логических комментария Давида "
      + "Непобедимого и первые две части «Писем» (Թղթեր) "
      + "Григора Магистроса. Это первые черновики, "
      + "сделанные с помощью ИИ: они ждут читателей, "
      + "знающих грабар, чтобы те их проверили.",
    sections: [
        ["Езник Кохбаци: «Опровержение ересей»",
          "Езник (ок. 380–450) родился в селе Колб в "
          + "Айрарате. Ученик Саака Партева и Месропа "
          + "Маштоца, он был послан в Эдессу и "
          + "Константинополь за греческими и сирийскими "
          + "рукописями и участвовал в переводе Библии. "
          + "Вероятно, это тот епископ Багревандский, "
          + "который присутствовал на Арташатском соборе "
          + "в 449 году.",
          "Его единственное сохранившееся сочинение, Եղծ "
          + "աղանդոց (441–449), состоит из четырёх книг: "
          + "против язычников, против религии персов "
          + "(зурванизм), против греческих философов и "
          + "против Маркиона. Это один из лучших образцов "
          + "грабара золотого века. Обе части переведены: "
          + "2042 и 904 строки."],
        ["Давид Непобедимый: три комментария",
          "Давид (VI век) был неоплатоническим философом "
          + "и учился в Александрии у Олимпиодора. По "
          + "армянскому преданию, он уроженец Тарона, а "
          + "прозвище объясняют его мастерством в споре. "
          + "Его труды написаны по-гречески и сохранились "
          + "по-армянски: это пособия, по которым "
          + "армянские школы веками учили логику.",
          "Переведены три комментария: к «Аналитикам» "
          + "Аристотеля, книге о силлогизме, в "
          + "четырнадцати лекциях (греческий оригинал "
          + "утрачен); к «Введению» Порфирия, "
          + "объясняющему род, вид, отличие, собственное "
          + "и привходящее, в двадцати девяти лекциях; и "
          + "к «Категориям» Аристотеля, десяти видам "
          + "того, что можно сказать о предмете, в двух "
          + "частях (он приписывается Давиду, а учёные "
          + "связывают его и с Элией). Дигилиб нумерует "
          + "единицы этих текстов, и перевод каждой "
          + "единицы стоит на отдельной строке."],
        ["Григор Магистрос: «Письма»",
          "Григор Магистрос (ок. 990–1058) был князем из "
          + "рода Пахлавуни и получил образование в Ани. "
          + "Он стоял на стороне царя Гагика II; когда "
          + "Византия присоединила царство Багратидов, он "
          + "служил империи дукой Месопотамии. Он знал "
          + "греческий и сирийский, собирал рукописи, "
          + "среди них труды Анании Ширакаци, и перевёл "
          + "«Тимея» и «Федона» Платона, которые "
          + "утрачены.",
          "Его «Письма» к католикосу Петросу, епископам, "
          + "братиям монастырей и греческому писцу "
          + "написаны учёным, изысканным слогом и служат "
          + "важным источником об Армении в годы, когда "
          + "Византия присоединила царство. Переведены "
          + "первые две части (960 и 722 строки, 69 из 88 "
          + "разделов); третья ждёт."],
        ["Читайте",
          "Рядом с каждой строкой на грабаре её перевод "
          + "на современный армянский, и каждое слово "
          + "можно посмотреть в словаре. У каждой книги "
          + "есть карточка: она открывается "
          + "кнопкой-свитком рядом с названием в "
          + "библиотеке и коротко рассказывает о книге. "
          + "Переводы — первые черновики, сделанные с "
          + "помощью ИИ: они ждут читателей, знающих "
          + "грабар, чтобы те их проверили."],
    ],
    links: [
      "Читать «Եղծ աղանդոց»",
      "Давид: Аналитики",
      "Давид: Введение",
      "Давид: Категории",
      "Читать «Письма»",
      "Помочь проверить переводы",
    ],
    ask: "Перевода какой книги на грабаре вы хотели бы "
      + "дальше?",
  },
}, {
  id: "zenob-glak",
  book: "/read/grabar/hovhan-mamikonean/"
    + "1-patmutiun-taronoy/01.txt",
  date: "2026-11-22",
  img: "zenob-glak.jpg",
  face: "zenob-glak-face.jpg",
  // the map of Taron, right of the words
  card: { pic: "zenob-glak.jpg", at: "100% 45%" },
  alt: "Zenob Glak, History of Taron, 4th century:"
    + " a painted map of Taron among mountains,"
    + " a castle on it, and a rider on a cliff",
  title: "The History of Taron on the shelf",
  lead: "The History of Taron (Պատմութիւն"
    + " Տարաւնոյ) tells how a land in the heart of"
    + " the Armenian Highland took a new faith and"
    + " fought for it. Its first part is"
    + " attributed to Zenob Glak (Զենոբ Գլակ), the"
    + " second is by Hovhan Mamikonean. The whole"
    + " book is now in the nxGir Library, in Grabar"
    + " and in modern Armenian, side by side.",
  banner: ["Զենոբ Գլակ",
    "Տարոնի պատմությունը՝ IV դարից. գիրքը"
    + " գրադարանում է"],
  banner_en: ["Zenob Glak",
    "The History of Taron, from the 4th century:"
    + " the book is in the Library"],
  banner_ru: ["Зеноб Глак",
    "История Тарона, с IV века: книга в библиотеке"],
  sections: [
    ["Who he was",
      "By tradition Zenob was a disciple of"
      + " Gregory the Illuminator, who came with him"
      + " from Caesarea; some sources call him a"
      + " Syrian. He was the first abbot of the"
      + " monastery of Surb Karapet in Taron, which"
      + " was called Glakavank after him."],
    ["The first part",
      "Sections Ա–Դ, 654 lines: at Gregory's"
      + " command Zenob writes to the Syrian bishops"
      + " how the new faith took hold in Taron. It"
      + " holds the letters of Gregory and the"
      + " bishops, and the two battles at Ardzan."],
    ["Hovhan Mamikonean's part",
      "Hovhan, a later abbot of Glak, carried the"
      + " book on (sections Ե–ԺԱ): the abbots of"
      + " Glak, and the wars of the Mamikonians of"
      + " Taron against the Persians. Scholars doubt"
      + " that Zenob wrote the first part himself,"
      + " and date the whole book to the 7th to"
      + " 10th centuries."],
    ["Read it",
      "The book, 1704 lines, is in the Library with"
      + " every Grabar line beside its modern"
      + " Armenian translation and every word open"
      + " to look up. The translations are first"
      + " drafts, made with AI: they wait for"
      + " readers who know Grabar to check them."],
  ],
  links: [
    ["Read the History of Taron", ZENOB
      + "1-patmutiun-taronoy"],
    ["Taron on the map", "/map"],
    ["Help review the translations",
      "/contribute"],
  ],
  ask: "Which other lands of the Highland have"
    + " a story that is still unread?",
  hy: {
    alt: "Զենոբ Գլակ, Տարոնի պատմություն, IV դար․ "
      + "Տարոնի նկարված քարտեզը լեռների մեջ, "
      + "նրա վրա ամրոց, իսկ ժայռի վրա՝ ձիավոր",
    title: "Տարոնի պատմությունը՝ գրադարանում",
    lead: "«Տարոնի պատմությունը» (Պատմութիւն "
      + "Տարաւնոյ) պատմում է, թե Հայկական "
      + "բարձրավանդակի սրտում գտնվող երկիրն ինչպես "
      + "ընդունեց նոր հավատը և պայքարեց դրա "
      + "համար։ Առաջին մասը վերագրվում է Զենոբ "
      + "Գլակին, երկրորդը Հովհան Մամիկոնյանինն է։ "
      + "Ամբողջ գիրքն այժմ nxGir գրադարանում է՝ "
      + "գրաբարով և աշխարհաբարով, կողք կողքի։",
    sections: [
      ["Ո՞վ էր նա",
        "Ավանդաբար Զենոբը Գրիգոր Լուսավորչի "
        + "աշակերտն էր և նրա հետ եկել էր Կեսարիայից․ "
        + "որոշ աղբյուրներ նրան ասորի են համարում։ "
        + "Նա Տարոնի Սուրբ Կարապետ վանքի առաջին "
        + "առաջնորդն էր, և վանքը նրա անունով կոչվեց "
        + "Գլակավանք։"],
      ["Առաջին մասը",
        "Ա–Դ հատվածները՝ 654 տող։ Գրիգորի "
        + "հրամանով Զենոբը ասորի եպիսկոպոսներին "
        + "գրում է, թե ինչպես նոր հավատը հաստատվեց "
        + "Տարոնում։ Այստեղ են Գրիգորի և "
        + "եպիսկոպոսների նամակները, ինչպես նաև "
        + "Արծանի երկու ճակատամարտերը։"],
      ["Հովհան Մամիկոնյանի մասը",
        "Գլակի հետագա առաջնորդ Հովհանը շարունակեց "
        + "գիրքը (Ե–ԺԱ հատվածներ)․ Գլակի "
        + "առաջնորդները և Տարոնի Մամիկոնյանների "
        + "պատերազմները պարսիկների դեմ։ Գիտնականները "
        + "կասկածում են, թե առաջին մասը Զենոբն է "
        + "գրել, և ամբողջ գիրքը թվագրում են "
        + "VII–X դարերով։"],
      ["Կարդացե՛ք",
        "Գիրքը՝ 1704 տող, գրադարանում է․ "
        + "գրաբարի յուրաքանչյուր տողի կողքին՝ "
        + "աշխարհաբար թարգմանությունը, և "
        + "յուրաքանչյուր բառ կարելի է որոնել։ "
        + "Թարգմանությունները նախնական "
        + "տարբերակներ են՝ պատրաստված արհեստական "
        + "բանականությամբ, և սպասում են գրաբար "
        + "իմացող ընթերցողների ստուգմանը։"],
    ],
    links: ["Կարդալ Տարոնի պատմությունը",
      "Տարոնը քարտեզի վրա",
      "Օգնել թարգմանությունների ստուգմանը"],
    ask: "Բարձրավանդակի էլ ո՞ր երկրների "
      + "պատմությունն է դեռ սպասում ընթերցողին։",
  },
  ru: {
    alt:
      "Зеноб Глак, История Тарона, IV век:"
      + " нарисованная карта Тарона среди гор, на ней"
      + " крепость, а на скале всадник",
    title:
      "История Тарона в библиотеке",
    lead:
      "«История Тарона» (Պատմութիւն Տարաւնոյ)"
      + " рассказывает, как страна в самом сердце"
      + " Армянского нагорья приняла новую веру и"
      + " боролась за неё. Первая часть приписывается"
      + " Зенобу Глаку (Զենոբ Գլակ), вторая принадлежит"
      + " Ованесу Мамиконяну. Вся книга теперь в"
      + " библиотеке nxGir, на грабаре и на современном"
      + " армянском, бок о бок.",
    sections: [
      ["Кем он был",
        "По преданию, Зеноб был учеником Григория"
        + " Просветителя и пришёл с ним из Кесарии;"
        + " некоторые источники называют его сирийцем."
        + " Он стал первым настоятелем монастыря Сурб"
        + " Карапет в Тароне, который по его имени"
        + " назвали Глакаванком."],
      ["Первая часть",
        "Разделы Ա–Դ, 654 строки: по велению Григория"
        + " Зеноб пишет сирийским епископам о том, как"
        + " новая вера утвердилась в Тароне. Здесь"
        + " письма Григория и епископов и две битвы при"
        + " Арцане."],
      ["Часть Ованеса Мамиконяна",
        "Ованес, позднейший настоятель Глака,"
        + " продолжил книгу (разделы Ե–ԺԱ): настоятели"
        + " Глака и войны Мамиконянов Тарона с персами."
        + " Учёные сомневаются, что первую часть написал"
        + " сам Зеноб, и датируют всю книгу VII–X веками."],
      ["Читайте",
        "Книга, 1704 строки, есть в библиотеке: рядом"
        + " с каждой строкой на грабаре её перевод на"
        + " современный армянский, и каждое слово можно"
        + " посмотреть в словаре. Переводы — первые"
        + " черновики, сделанные с помощью ИИ: они ждут"
        + " читателей, знающих грабар, чтобы те их"
        + " проверили."],
    ],
    links: ["Читать Историю Тарона",
      "Тарон на карте",
      "Помочь проверить переводы"],
    ask:
      "Какие ещё земли нагорья хранят историю, которую"
      + " пока никто не прочёл?",
  },
}, {
  id: "smbat-sparapet",
  book: "/read/grabar/smbat-sparapet/"
    + "2-taregirk/01.txt",
  bookText: {
    hy: "Կարդալ Տարեգիրքը →",
    en: "Read the Taregirk →",
    ru: "Читать Летопись →",
  },
  date: "2026-11-16",
  img: "smbat-sparapet.jpg",
  face: "smbat-sparapet-face.jpg",
  // his face, right of his name
  card: { pic: "smbat-sparapet-face.jpg", at: "70% 30%" },
  alt: "Smbat Sparapet in a red cloak, a quill"
    + " and a book in his hands; behind him a"
    + " fortress under a snowy mountain, and a"
    + " Mongol khan receiving an envoy",
  title: "Smbat Sparapet on the shelf",
  lead: "Smbat Sparapet (Սմբատ Սպարապետ,"
    + " 1208–1276) was not just a warrior: he was"
    + " a diplomat, a lawgiver and a historian."
    + " Both of his books are now in the nxGir"
    + " Library, in Grabar and in modern"
    + " Armenian, side by side.",
  banner: ["Սմբատ Սպարապետ",
    "Զորավար, դիվանագետ և պատմիչ. նրա"
    + " գրքերը գրադարանում են"],
  banner_en: ["Smbat Sparapet",
    "Commander, diplomat and historian: his"
    + " books are in the Library"],
  banner_ru: ["Смбат Спарапет",
    "Полководец, дипломат и историк: его книги в"
    + " библиотеке"],
  sections: [
    ["Who he was",
      "Smbat was born in 1208 in the Armenian"
      + " kingdom of Cilicia, on the Mediterranean"
      + " coast, the son of Constantine of"
      + " Baberon, the regent of the kingdom. When"
      + " his younger brother Hetum I was crowned"
      + " king in 1226, Smbat became his sparapet:"
      + " the constable, commander of the army.",
      "He held that office for half a century. He"
      + " led the army against the Seljuk sultans"
      + " of Rum and the Mamluks of Egypt, and fell"
      + " in battle in 1276, at Sarvandikar, an old"
      + " man still in the saddle."],
    ["A journey to the Great Khan",
      "In 1247, when the Mongols had become the"
      + " greatest power of Asia, Hetum sent Smbat"
      + " to their court at Karakorum. He crossed"
      + " Persia and Central Asia, met Güyük Khan,"
      + " and came home in 1250 with an agreement"
      + " that kept Cilicia safe for years, as an"
      + " ally rather than a conquered land.",
      "On the way he wrote from Samarkand to his"
      + " brother-in-law, the king of Cyprus,"
      + " about the lands and peoples he saw. The"
      + " letter was copied in Latin and read in"
      + " Europe: one of the first eyewitness"
      + " accounts of the Mongol empire to reach"
      + " it."],
    ["A translator of laws",
      "Cilicia lived beside the crusader states,"
      + " and Smbat knew their French. He"
      + " translated the Assizes of Antioch, the"
      + " laws of the Frankish principality, into"
      + " Armenian. The French original is lost:"
      + " the laws survive only in his"
      + " translation."],
    ["The Datastanagirk, his book of laws",
      "In 1265 he made a law book for the kingdom,"
      + " reworking the Datastanagirk of Mkhitar"
      + " Gosh, a century older. He says he moved"
      + " the laws out of old, hard books into the"
      + " everyday words people spoke; so it is"
      + " written in the Middle Armenian of"
      + " Cilicia, with French, Greek and Arabic"
      + " words in it.",
      "Its 211 sections cover the whole life of a"
      + " kingdom: the rights of the king, coin and"
      + " castles; war and spoils; the church and"
      + " its offices; marriage and divorce;"
      + " inheritance; trade, mills and gardens;"
      + " slaves and hired labour; loans and"
      + " usury; damage done by fire, floods and"
      + " animals; killing and wounding, willing"
      + " and unwilling."],
    ["The Taregirk, his chronicle",
      "His chronicle tells the story of Armenia"
      + " year by year, from 951 to his own time:"
      + " the Bagratid kings of Ani and the"
      + " emperors of Byzantium; the fall of Ani"
      + " to Alp Arslan in 1064; the death of the"
      + " last king, Gagik II; the Rubenid princes"
      + " of Cilicia and the crowning of Levon,"
      + " its first king, in 1198.",
      "Then it comes to the events he lived"
      + " through, and to the sieges of Tarsus"
      + " he told himself. Others carried it on to"
      + " 1331, and added lists of the princes and"
      + " kings of Cilicia, its constables and the"
      + " emperors of Rome and Byzantium. Each"
      + " part opens with a contents list by"
      + " year."],
    ["Read them",
      "Both books are in the Library, with every"
      + " Grabar line beside its modern Armenian"
      + " translation and every word open to look"
      + " up. The translations are first drafts,"
      + " made with AI: they wait for readers who"
      + " know Grabar to check them line by"
      + " line."],
  ],
  links: [
    ["Read the Taregirk", SMBAT + "2-taregirk"],
    ["Read the Datastanagirk",
      SMBAT + "1-datastanagirk"],
    ["Help review the translations",
      "/contribute"],
  ],
  ask: "How many remarkable stories from"
    + " Armenian history are still waiting to be"
    + " rediscovered?",
  hy: {
    alt:
      "Սմբատ Սպարապետը կարմիր թիկնոցով, ձեռքին գրիչ և "
      + "գիրք. նրա հետևում ամրոց է ձյունածածկ լեռան տակ, "
      + "իսկ մոնղոլ խանն ընդունում է դեսպանին",
    title: "Սմբատ Սպարապետը՝ գրադարանում",
    lead:
      "Սմբատ Սպարապետը (Սմբատ Սպարապետ, 1208–1276) "
      + "պարզապես զորական չէր․ նա դիվանագետ էր, օրենսդիր "
      + "և պատմիչ։ Նրա երկու գրքերն էլ այժմ հասանելի են "
      + "nxGir գրադարանում՝ կողք կողքի, գրաբարով և "
      + "աշխարհաբարով։",
    sections: [
      ["Ո՞վ էր նա",
        "Սմբատը ծնվել է 1208 թվականին Կիլիկիայի "
        + "հայկական թագավորությունում՝ Միջերկրական ծովի "
        + "ափին։ Նա թագավորության խնամակալ Կոստանդին "
        + "Պապեռոնի որդին էր։ Երբ 1226 թվականին նրա "
        + "կրտսեր եղբայր Հեթում Ա-ն թագադրվեց, Սմբատը "
        + "դարձավ սպարապետ՝ զորքի գլխավոր հրամանատարը։",
        "Նա այդ պաշտոնը զբաղեցրեց շուրջ կես դար։ Սմբատը "
        + "գլխավորել է հայկական զորքերը Ռումի սելջուկ "
        + "սուլթանների և Եգիպտոսի մամլուքների դեմ մղված "
        + "պատերազմներում։ 1276 թվականին նա զոհվեց "
        + "Սարվանդիքարի ճակատամարտում՝ արդեն տարեց "
        + "հասակում, բայց դեռևս մարտական նժույգի վրա։"],
      ["Ճանապարհորդություն դեպի Մեծ խանի արքունիք",
        "1247 թվականին, երբ մոնղոլները դարձել էին "
        + "Ասիայի ամենահզոր ուժը, Հեթումը Սմբատին "
        + "ուղարկեց նրանց արքունիք՝ Կարակորում։ Նա անցավ "
        + "Պարսկաստանով և Կենտրոնական Ասիայով, հանդիպեց "
        + "Գույուկ խանին և 1250 թվականին վերադարձավ մի "
        + "համաձայնությամբ, որը տարիներ շարունակ ապահովեց "
        + "Կիլիկիայի անվտանգությունը՝ որպես դաշնակցի, այլ "
        + "ոչ թե նվաճված երկրի։",
        "Ճանապարհին՝ Սամարղանդից, նա նամակ գրեց իր "
        + "փեսային՝ Կիպրոսի թագավորին՝ պատմելով իր տեսած "
        + "երկրների ու ժողովուրդների մասին։ Նամակը "
        + "թարգմանվեց լատիներեն և տարածվեց Եվրոպայում՝ "
        + "դառնալով մոնղոլական կայսրության մասին այնտեղ "
        + "հասած առաջին ականատեսի վկայություններից մեկը։"],
      ["Օրենքների թարգմանիչը",
        "Կիլիկիան հարևան էր խաչակիրների "
        + "պետություններին, և Սմբատը տիրապետում էր նրանց "
        + "լեզվին՝ ֆրանսերենին։ Նա հայերեն թարգմանեց "
        + "Անտիոքի ասիզները՝ ֆրանկյան իշխանապետության "
        + "օրենքները։ Ֆրանսերեն բնագիրը կորել է․ այդ "
        + "օրենքները մեզ են հասել միայն Սմբատի "
        + "թարգմանությամբ։"],
      ["«Դատաստանագիրք»-ը՝ նրա օրենսգիրքը",
        "1265 թվականին նա թագավորության համար կազմեց "
        + "օրենսգիրք՝ վերամշակելով շուրջ մեկ դար առաջ "
        + "Մխիթար Գոշի ստեղծած «Դատաստանագիրքը»։ Ինքը՝ "
        + "Սմբատը, նշում է, որ օրենքները հին ու "
        + "դժվարամատչելի գրքերից տեղափոխել է մարդկանց "
        + "առօրյա խոսքին ավելի մոտ լեզվի։ Այդ պատճառով "
        + "աշխատությունը գրված է Կիլիկիայի միջին "
        + "հայերենով՝ ֆրանսերեն, հունարեն և արաբերեն "
        + "բառերի գործածությամբ։",
        "Գրքի 211 հոդվածներն ընդգրկում են թագավորության "
        + "կյանքի գրեթե բոլոր ոլորտները՝ թագավորի "
        + "իրավունքները, դրամը և ամրոցները, պատերազմն ու "
        + "ավարը, եկեղեցին և նրա պաշտոնները, "
        + "ամուսնությունն ու ամուսնալուծությունը, "
        + "ժառանգությունը, առևտուրը, ջրաղացներն ու "
        + "այգիները, ստրկությունն ու վարձու աշխատանքը, "
        + "փոխառություններն ու վաշխառությունը, հրդեհների, "
        + "ջրհեղեղների և կենդանիների պատճառած վնասները, "
        + "սպանությունն ու մարմնական վնասվածքները՝ "
        + "դիտավորյալ և ոչ դիտավորյալ։"],
      ["«Տարեգիրք»-ը՝ նրա ժամանակագրությունը",
        "Սմբատի ժամանակագրությունը պատմում է Հայաստանի "
        + "պատմությունը տարեցտարի՝ 951 թվականից մինչև իր "
        + "ապրած ժամանակները։ Այնտեղ հիշատակվում են Անիի "
        + "Բագրատունի թագավորներն ու Բյուզանդիայի "
        + "կայսրերը, 1064 թվականին Ալփ Արսլանի կողմից "
        + "Անիի գրավումը, վերջին թագավոր Գագիկ Բ-ի մահը, "
        + "Կիլիկիայի Ռուբինյան իշխանները և 1198 թվականին "
        + "Լևոնի՝ Կիլիկիայի առաջին թագավորի "
        + "թագադրությունը։",
        "Այնուհետև պատմությունը հասնում է այն "
        + "իրադարձություններին, որոնց ականատեսն էր ինքը՝ "
        + "Սմբատը, այդ թվում՝ Տարսոնի պաշարումներին, "
        + "որոնց մասին նա պատմում է անձամբ։ Հետագա "
        + "հեղինակները շարունակել են ժամանակագրությունը "
        + "մինչև 1331 թվականը՝ ավելացնելով Կիլիկիայի "
        + "իշխանների ու թագավորների, սպարապետների, ինչպես "
        + "նաև Հռոմի և Բյուզանդիայի կայսրերի ցանկերը։ "
        + "Յուրաքանչյուր հատված սկսվում է ըստ տարիների "
        + "կազմված բովանդակության ցանկով։"],
      ["Կարդացե՛ք դրանք",
        "Երկու գրքերն էլ հասանելի են nxGir գրադարանում․ "
        + "գրաբարի յուրաքանչյուր տողի կողքին տեղադրված է "
        + "դրա աշխարհաբար թարգմանությունը, և "
        + "յուրաքանչյուր բառ կարելի է առանձին որոնել ու "
        + "ուսումնասիրել։",
        "Թարգմանությունները դեռ նախնական տարբերակներ "
        + "են՝ պատրաստված արհեստական բանականության "
        + "օգնությամբ։ Դրանք սպասում են գրաբարին "
        + "տիրապետող ընթերցողներին, որոնք կկարողանան "
        + "ստուգել և ճշգրտել դրանք՝ տող առ տող։"],
    ],
    links: ["Կարդալ Տարեգիրքը",
      "Կարդալ Դատաստանագիրքը",
      "Օգնել թարգմանությունների ստուգմանը"],
    ask:
      "Հայոց պատմության դեռ քանի՞ ուշագրավ պատմություն "
      + "է սպասում իր վերահայտնագործողներին։",
  },
  ru: {
    alt:
      "Смбат Спарапет в красном плаще, с пером и"
      + " книгой в руках; позади крепость под снежной"
      + " горой и монгольский хан, принимающий посла",
    title:
      "Смбат Спарапет в библиотеке",
    lead:
      "Смбат Спарапет (Սմբատ Սպարապետ, 1208–1276) был"
      + " не только воином: он был дипломатом,"
      + " законодателем и историком. Обе его книги"
      + " теперь в библиотеке nxGir, на грабаре и на"
      + " современном армянском, бок о бок.",
    sections: [
      ["Кем он был",
        "Смбат родился в 1208 году в Армянском царстве"
        + " Киликии, на берегу Средиземного моря, в"
        + " семье Константина Баберонского, регента"
        + " царства. Когда в 1226 году его младший брат"
        + " Хетум I был коронован, Смбат стал его"
        + " спарапетом — главнокомандующим войска.",
        "Он занимал эту должность полвека. Он водил"
        + " войско против сельджукских султанов Рума и"
        + " египетских мамлюков и пал в бою в 1276 году"
        + " при Сарвандикаре — уже старым, но всё ещё в"
        + " седле."],
      ["Путешествие к великому хану",
        "В 1247 году, когда монголы стали величайшей"
        + " силой Азии, Хетум отправил Смбата к их двору"
        + " в Каракорум. Он пересёк Персию и Среднюю"
        + " Азию, встретился с Гуюк-ханом и в 1250 году"
        + " вернулся с соглашением, которое на годы"
        + " обезопасило Киликию — как союзника, а не"
        + " покорённую страну.",
        "В пути, из Самарканда, он написал своему"
        + " зятю, королю Кипра, о землях и народах,"
        + " которые видел. Письмо переписали по-латыни и"
        + " читали в Европе: это одно из первых"
        + " свидетельств очевидца о Монгольской империи,"
        + " дошедших туда."],
      ["Переводчик законов",
        "Киликия соседствовала с государствами"
        + " крестоносцев, и Смбат знал их французский."
        + " Он перевёл на армянский Антиохийские ассизы"
        + " — законы франкского княжества. Французский"
        + " оригинал утрачен: законы сохранились только"
        + " в его переводе."],
      ["«Судебник», его книга законов",
        "В 1265 году он составил для царства судебник,"
        + " переработав «Судебник» Мхитара Гоша,"
        + " написанный веком раньше. По его словам, он"
        + " перенёс законы из старых трудных книг в"
        + " повседневную речь; поэтому книга написана на"
        + " среднеармянском языке Киликии, с"
        + " французскими, греческими и арабскими словами.",
        "Её 211 статей охватывают всю жизнь царства:"
        + " права царя, монету и крепости; войну и"
        + " добычу; церковь и её чины; брак и развод;"
        + " наследство; торговлю, мельницы и сады; рабов"
        + " и наёмный труд; займы и ростовщичество;"
        + " ущерб от пожаров, наводнений и животных;"
        + " убийства и ранения, умышленные и"
        + " неумышленные."],
      ["«Летопись», его хроника",
        "Его хроника рассказывает историю Армении год"
        + " за годом, с 951 года до его собственного"
        + " времени: цари Багратиды в Ани и императоры"
        + " Византии; взятие Ани Алп-Арсланом в 1064"
        + " году; смерть последнего царя Гагика II;"
        + " князья Рубениды в Киликии и коронация"
        + " Левона, её первого царя, в 1198 году.",
        "Затем она доходит до событий, которые он"
        + " пережил сам, и до осад Тарса, о которых он"
        + " рассказывает лично. Другие продолжили её до"
        + " 1331 года и добавили списки князей и царей"
        + " Киликии, её спарапетов и императоров Рима и"
        + " Византии. Каждая часть начинается с"
        + " оглавления по годам."],
      ["Читайте",
        "Обе книги есть в библиотеке: рядом с каждой"
        + " строкой на грабаре её перевод на современный"
        + " армянский, и каждое слово можно посмотреть в"
        + " словаре. Переводы — первые черновики,"
        + " сделанные с помощью ИИ: они ждут читателей,"
        + " знающих грабар, чтобы те проверили их строка"
        + " за строкой."],
    ],
    links: ["Читать Летопись",
      "Читать Судебник",
      "Помочь проверить переводы"],
    ask:
      "Сколько ещё удивительных историй армянской"
      + " истории ждут, чтобы их открыли заново?",
  },
}];

// the picture, a button: it opens the whole
// picture over the page (a dialog; a click, Esc or
// the close button shuts it)
function zoomable(a) {
  const img = h("img", { src: a.img, width: "1200",
    height: "800", alt: a.alt });
  const open = h("button", { type: "button",
    class: "zoom", "aria-label": "Enlarge the picture" },
  img);
  open.addEventListener("click", () => {
    const big = h("img", { src: a.img, alt: a.alt });
    const shut = h("button", { type: "button",
      class: "shut", "aria-label": "Close" }, "×");
    const box = h("dialog", { class: "lightbox" },
      shut, big);
    const close = () => {
      box.close();
      box.remove();
    };
    box.addEventListener("click", close);
    box.addEventListener("cancel", () => box.remove());
    document.body.append(box);
    box.showModal();
  });
  return h("figure", { class: "hero wide" }, open);
}
