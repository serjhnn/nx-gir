// nx-gir web: the blog (#/blog), the comics
// (#/comics) and the Features page (#/features).
// Loaded before app.js (index.html).
"use strict";

// -- blog --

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

// the themes of the posts: THEMES in nxgir_blog.py;
// each has a sub page, #/blog/theme/<name>
const BLOG_THEMES = {
  site: { hy: "Կայքի մասին", en: "About the site",
    ru: "О сайте" },
  authors: { hy: "Հեղինակների մասին",
    en: "About authors", ru: "Об авторах" },
  books: { hy: "Գրքերի մասին", en: "About books",
    ru: "О книгах" },
  tech: { hy: "Տեխնիկական", en: "Technical",
    ru: "Техническое" },
};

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

// The meanings of words have a language picker of
// their own; one picked there is kept until the
// language of the site changes. Every other page
// is in the language of the address (the language
// slider is the only picker).
const pagePick = {};

window.addEventListener("langchange", () => {
  for (const k of Object.keys(pagePick)) {
    delete pagePick[k];
  }
});

// the pickers' own languages once kept in the
// browser: the address says it now
try {
  for (const k of ["nxgir-blog-lang",
    "nxgir-author-lang", "nxgir-lang"]) {
    localStorage.removeItem(k);
  }
} catch (e) {}

// the language of the blog's pages: the site's
function blogLang() {
  return LANG;
}

// a post's version in lang, or its first one
function version(p, lang) {
  return p.versions.find((v) => v.lang === lang)
    || p.versions[0];
}

// the places a post or series names, as links to the
// map: the names (by id) come from the map's data;
// null when it names none or the data is missing
async function placeNames(item) {
  if (!item || !item.places || !item.places.length) {
    return null;
  }
  try {
    const m = await api("map");
    return new Map(m.places.map((x) => [x.id, x.names]));
  } catch (e) {
    return null;
  }
}

function placeChips(item, names, lang) {
  const ids = names
    ? item.places.filter((id) => names.has(id)) : [];
  if (!ids.length) return null;
  return h("p", { class: "post-places", lang },
    icon(ICONS.map),
    h("span", {}, ids.flatMap((id, i) => [i ? ", " : "",
      h("a", { href: "#/map/" + id },
        names.get(id)[lang])])));
}

// a YouTube video in a post: its still (a file of
// ours) and a play button; YouTube is loaded only
// when it is played, from its no-cookie address,
// and the link opens it on YouTube
function videoBlock(id, alt, still) {
  const watch = "https://www.youtube.com/watch?v=" + id;
  const play = h("button", { type: "button",
    class: "video-play", "aria-label":
      t("video.play") + ": " + alt },
  h("img", { src: "img/" + still, alt,
    loading: "lazy" }),
  h("span", { class: "video-icon",
    "aria-hidden": "true" }));
  const box = h("div", { class: "video" }, play);
  play.addEventListener("click", () => {
    const f = h("iframe", {
      src: "https://www.youtube-nocookie.com/embed/"
        + id + "?autoplay=1&rel=0",
      title: alt,
      allow: "autoplay; encrypted-media;"
        + " picture-in-picture; fullscreen",
      allowfullscreen: "",
      referrerpolicy:
        "strict-origin-when-cross-origin" });
    play.replaceWith(f);
  });
  return h("figure", { class: "video-fig" }, box,
    h("figcaption", {},
      t("video.note") + " ",
      h("a", { href: watch, target: "_blank",
        rel: "noopener" }, t("video.youtube"))));
}

// a small spinning cube (CSS 3D), the icon of a
// link to a 3D page
function cube3d() {
  return h("span", { class: "cube-box",
    "aria-hidden": "true" },
  h("span", { class: "cube" },
    [0, 1, 2, 3, 4, 5].map(() => h("i"))));
}

// a prompt in a post: a panel apart from the text,
// with a button that copies it
function promptBlock(text) {
  const b = h("button", { type: "button",
    class: "prompt-copy" }, t("blog.copy"));
  b.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(text);
      b.textContent = t("r.copied");
    } catch (e) {
      // no clipboard: select it to copy by hand
      const r = document.createRange();
      r.selectNodeContents(b.previousSibling);
      const sel = getSelection();
      sel.removeAllRanges();
      sel.addRange(r);
    }
  });
  return h("div", { class: "prompt" },
    h("pre", { lang: "en" }, text), b);
}

// the line over a post's title: its date and its
// author, linked to the About page
function postMeta(date, lang) {
  return h("div", { class: "post-meta" },
    h("time", { datetime: date }, longDay(date, lang)),
    " · ",
    h("a", { href: "#/about", rel: "author" },
      t("post.author")));
}

// one post: its date, title and text (parse()
// in nxgir_blog.py: ["p", text], ["h", text],
// ["img", file, alt], ["video", id, alt, still] or
// ["link", text, "#/page"], ["prompt", text] or
// ["list", [item, ...]])
function postItem(p, lang) {
  const v = version(p, lang);
  return h("article", { class: "post p-" + p.slug,
    id: "post-" + p.slug, lang: v.lang },
  postMeta(p.date, v.lang),
  h("h2", {},
    h("a", { href: "#/blog/" + p.slug },
      named(v.title))),
  v.blocks.map(([kind, text, alt, still]) =>
    kind === "video"
      ? videoBlock(text, alt, still)
      : kind === "link"
      ? h("p", { class: "post-link" },
        h("a", { href: alt },
          /^#\/(map)?3d(\/|$)/.test(alt) ? cube3d()
            : null,
          named(text)))
      : kind === "img"
      ? h("img", { src: "img/" + text, alt,
        loading: "lazy" })
      : kind === "prompt"
      ? promptBlock(text)
      : kind === "list"
      ? h("ul", {}, text.map((x) => h("li", {}, named(x))))
      : h(kind === "h" ? "h3" : "p",
        kind === "cap" ? { class: "cap" } : {},
        named(text))));
}

// a post in the list: a card with its date,
// title and first paragraph, the whole card a
// link to the post's own page
function postCard(p, lang) {
  const v = version(p, lang);
  const lead = v.blocks.find(([k]) => k === "p");
  return h("a", { class: "post-card",
    href: "#/blog/" + p.slug, lang: v.lang },
  h("span", { class: "pc-top" },
    h("time", { datetime: p.date },
      longDay(p.date, v.lang)),
    h("span", { class: "pc-more" },
      BLOG[v.lang].read)),
  h("span", { class: "pc-title" }, named(v.title)),
  lead ? h("span", { class: "pc-lead" },
    named(lead[1]))
    : null);
}

// #/blog: all the posts, newest first, always: no
// theme is remembered; #/blog/<slug>
// that one post; #/blog/<slug>/<lang> in lang;
// #/blog/theme/<name> the posts of one theme
async function blogPage(path) {
  let [slug, want] = path.split("/");
  let theme = null;
  if (slug === "theme") {
    theme = want;
    if (!(theme in BLOG_THEMES)) {
      throw new Error(t("err.theme"));
    }
    slug = want = "";
  }
  const home = !slug && !theme;
  const data = await api("blog");
  const one = slug
    ? data.posts.find((p) => p.slug === slug) : null;
  if (slug && !one) throw new Error(t("err.post"));
  const names = await placeNames(one);
  const posts = theme
    ? data.posts.filter((p) => p.theme === theme)
    : data.posts;
  const draw = () => {
    // the languages the posts on this page have;
    // the one picked, if they have it
    const have = new Set((one ? [one] : posts)
      .flatMap((p) => p.versions.map((v) => v.lang)));
    const langs = Object.keys(BLOG)
      .filter((l) => have.has(l));
    const lang = have.has(blogLang()) || !langs.length
      ? blogLang() : langs[0];
    const t = BLOG[lang];
    // "All", then one tab for each theme
    const tabs = h("nav", { class: "filters outline themes",
      "aria-label": "Themes", lang },
    h("a", { href: "#/blog",
      "aria-current": home ? "page" : null }, t.all),
    Object.entries(BLOG_THEMES).map(([k, v]) =>
      h("a", { href: "#/blog/theme/" + k,
      "aria-current": k === theme ? "page" : null },
      v[lang])));
    const name = theme
      ? BLOG_THEMES[theme][lang] : "";
    document.title = (one ? version(one, lang).title
      + " · " : "") + (name ? name + " · " : "")
      + t.title + " · " + NAME;
    show(
      h("p", { class: "crumbs", lang },
        h("a", { href: "#/" }, t.home),
        one || !home ? [" · ", h("a", { href: "#/blog" },
          t.title)] : null,
        one && one.theme ? [" · ", h("a", {
          href: "#/blog/theme/" + one.theme },
        BLOG_THEMES[one.theme][lang])] : null),
      one ? null : h("h1", { lang }, name || t.title),
      one ? null : h("p", { class: "sub", lang },
        named(t.sub)),
      one ? null : tabs,
      one ? placeChips(one, names, lang) : null,
      h("div", {
        class: "blog" + (one ? " one p-" + one.slug : "") },
        one ? postItem(one, lang)
          : posts.length
            ? posts.map((p) => postCard(p, lang))
            : h("p", { class: "empty", lang },
              t.none)));
  };
  draw();
}

// -- comics --

// the words of the Comics page, by language
const COMICS_UI = {
  hy: { title: "Կոմիքսներ",
    sub: "Գրադարանի գրքերի տեսարանները՝ պատկերներով",
    none: "Շարքեր դեռ չկան։" },
  en: { title: "Comics",
    sub: "Scenes from the books of the Library",
    none: "No series yet." },
  ru: { title: "Комиксы",
    sub: "Сцены из книг Библиотеки",
    none: "Серий пока нет." },
};

// a series in the list: its first picture as the
// cover, its date, title and intro, the whole card
// a link to the series' own page
function comicCard(s, lang) {
  const v = version(s, lang);
  const lead = v.blocks.find(([k]) => k === "p");
  const cover = v.blocks.find(([k]) => k === "img");
  return h("a", { class: "post-card comic-card",
    href: "#/comics/" + s.slug, lang: v.lang },
  cover ? h("img", { src: "img/" + cover[1],
    alt: cover[2], loading: "lazy" }) : null,
  h("span", { class: "pc-top" },
    h("time", { datetime: s.date },
      longDay(s.date, v.lang)),
    h("span", { class: "pc-more" },
      BLOG[v.lang].read)),
  h("span", { class: "pc-title" }, named(v.title)),
  lead ? h("span", { class: "pc-lead" },
    named(lead[1])) : null);
}

// one series, whole: the pages (pictures with their
// notes) one under the other, full width
function comicItem(s, lang) {
  const v = version(s, lang);
  return h("article", { class: "post comic p-" + s.slug,
    lang: v.lang },
  postMeta(s.date, v.lang),
  h("h2", {}, named(v.title)),
  v.blocks.map(([kind, text, alt, still]) =>
    kind === "video"
      ? videoBlock(text, alt, still)
      : kind === "link"
      ? h("p", { class: "post-link" },
        h("a", { href: alt },
          /^#\/(map)?3d(\/|$)/.test(alt) ? cube3d()
            : null,
          named(text)))
      : kind === "img"
      ? h("img", { src: "img/" + text, alt,
        loading: "lazy" })
      : kind === "prompt"
      ? promptBlock(text)
      : kind === "list"
      ? h("ul", {}, text.map((x) => h("li", {}, named(x))))
      : h(kind === "h" ? "h3" : "p",
        kind === "cap" ? { class: "cap" } : {},
        named(text))));
}

// #/comics: the series, newest first; #/comics/<slug>
// one series; #/comics/<slug>/<lang> in lang (the
// language is the blog's choice)
async function comicsPage(path) {
  const [slug] = path.split("/");
  const data = await api("comics");
  const one = slug
    ? data.series.find((s) => s.slug === slug) : null;
  if (slug && !one) throw new Error(t("err.series"));
  const names = await placeNames(one);
  const draw = () => {
    const have = new Set((one ? [one] : data.series)
      .flatMap((s) => s.versions.map((v) => v.lang)));
    const langs = Object.keys(BLOG)
      .filter((l) => have.has(l));
    const lang = have.has(blogLang()) || !langs.length
      ? blogLang() : langs[0];
    const t = COMICS_UI[lang];
    document.title = (one ? version(one, lang).title
      + " · " : "") + t.title + " · " + NAME;
    show(
      h("p", { class: "crumbs", lang },
        h("a", { href: "#/" }, BLOG[lang].home),
        one ? [" · ", h("a", { href: "#/comics" },
          t.title)] : null),
      one ? null : h("h1", { lang }, t.title),
      one ? null : h("p", { class: "sub", lang },
        t.sub),
      one ? placeChips(one, names, lang) : null,
      one ? h("div", { class: "blog one comics" },
        comicItem(one, lang))
        : h("div", { class: "blog comics-list" },
          data.series.length
            ? data.series.map((s) => comicCard(s, lang))
            : h("p", { class: "empty", lang }, t.none)));
  };
  draw();
}

// -- features --

// the page's blocks as an intro (the paragraphs
// before the first feature) and one card per
// "## " feature with its paragraphs
function featureCards(blocks) {
  const intro = [];
  const list = h("ul", { class: "features" });
  let card = null;
  for (const [kind, text] of blocks) {
    if (kind === "h") {
      card = h("li", {}, h("h2", {}, text));
      list.append(card);
    } else if (card) {
      card.append(h("p", {}, text));
    } else {
      intro.push(h("p", { class: "sub" }, text));
    }
  }
  return [intro, list];
}

// #/features: what the site can do, in the
// language picked for the blog; #/features/<lang>
// in lang
async function featuresPage(want) {
  const data = await api("features");
  const draw = () => {
    const langs = data.versions.map((v) => v.lang);
    const lang = langs.includes(blogLang())
      || !langs.length ? blogLang() : langs[0];
    const v = data.versions.find((x) =>
      x.lang === lang);
    document.title = (v ? v.title : "Features")
      + " · " + NAME;
    const [intro, list] = v ? featureCards(v.blocks)
      : [[], null];
    show(
      h("p", { class: "crumbs", lang },
        h("a", { href: "#/" }, BLOG[lang].home)),
      h("h1", { lang }, v ? v.title : "Features"),
      h("div", { lang }, intro),
      v ? h("div", { lang }, list)
        : h("p", { class: "empty" }, t("nothing")));
  };
  draw();
}
