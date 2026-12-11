// nx-gir web: the page /notes, every note and
// bookmark of every book (/api/saved: the saved
// state on the local server, this browser on the
// published copy, kept in step with the account by
// js/account.js), and the saved searches (app.js).
// Three tabs: notes, bookmarks, searches (?tab=
// opens one); a box that finds; notes by book or
// the newest first; a note edited or deleted in
// place, a bookmark removed, a search renamed or
// removed; all of them as one .txt file.
// Loaded when it opens (need("notes")).
"use strict";

const NOTES_TAB = "nxgir-notes-tab";
const NOTES_SORT = "nxgir-notes-sort";

function keptPick(key, all) {
  try {
    const v = localStorage.getItem(key);
    return all.includes(v) ? v : all[0];
  } catch (e) {
    return all[0];
  }
}

function keepPick(key, v) {
  try {
    localStorage.setItem(key, v);
  } catch (e) {}
}

// does a note or bookmark have every word of q
function notesMatch(item, book, q) {
  if (!q) return true;
  const all = [item.text || "", item.quote || "",
    book.title].join(" ").toLowerCase();
  return q.toLowerCase().split(/\s+/)
    .every((w) => all.includes(w));
}

// the address of a line of a book
function lineHref(name, line) {
  return "/read/" + enc(name) + "?line=" + line;
}

// all of them as text, book by book, then the
// saved searches (their addresses from base)
function notesText(books, searches = [], base = "") {
  const out = [NAME + " · " + t("nav.notes") + " · "
    + new Date().toISOString().slice(0, 10), ""];
  for (const b of books) {
    out.push("## " + b.title, "");
    for (const n of b.notes) {
      out.push(t("r.line", n.line)
        + (n.date ? " · " + n.date : ""),
      "«" + n.quote + "»", n.text, "");
    }
    for (const m of b.marks) {
      out.push("☆ " + t("r.line", m.line)
        + (m.text ? " · " + m.text : ""));
    }
    if (b.marks.length) out.push("");
  }
  if (searches.length) {
    out.push("## " + t("nt.searches"), "");
  }
  for (const x of searches) {
    out.push((x.name ? x.name + " · " : "") + x.q
      + " · " + searchAbout(x.href), base + x.href, "");
  }
  return out.join("\n");
}

function notesDownload(books, searches) {
  const a = h("a", {
    href: "data:text/plain;charset=utf-8,"
      + encodeURIComponent(notesText(books, searches,
        location.origin)),
    download: "nxgir-notes-"
      + new Date().toISOString().slice(0, 10)
      + ".txt" });
  document.body.append(a);
  a.click();
  a.remove();
}

async function notesPage(query) {
  const data = await api("saved");
  document.title = t("nav.notes") + " · " + NAME;
  const books = data.books;
  const TABS = ["notes", "marks", "searches"];
  const asked = new URLSearchParams(query || "")
    .get("tab");
  let tab = TABS.includes(asked) ? asked
    : keptPick(NOTES_TAB, TABS);
  // the saved searches: drawn again when the
  // account brings others (SY.used)
  SY.used = true;
  let searches = searchesKept(SAVED_SEARCHES);
  let sort = keptPick(NOTES_SORT, ["book", "new"]);
  let q = "";
  const nNotes = books.reduce(
    (k, b) => k + b.notes.length, 0);
  const nMarks = books.reduce(
    (k, b) => k + b.marks.length, 0);
  const sub = h("p", { class: "sub" });
  const list = h("div", { class: "nt-list" });
  const find = h("input", { type: "search",
    class: "nt-find", placeholder: t("nt.find"),
    "aria-label": t("nt.find") });
  find.addEventListener("input", () => {
    q = find.value.trim();
    draw();
  });
  // a switch of two or three, as on the reader's
  // panel
  const seg = (label, opts, now, pick) => {
    const box = h("div", { class: "seg nt-seg",
      role: "group", "aria-label": label });
    for (const [k, name] of opts) {
      box.append(btn(name, () => pick(k), {
        "aria-pressed": String(k === now) }));
    }
    return box;
  };
  const tabs = h("div", { class: "nt-tabs" });
  const sorts = h("div", { class: "nt-sorts" });
  const tools = h("div", { class: "nt-tools" },
    find, sorts);
  const drawTabs = () => {
    tabs.replaceChildren(seg(t("nav.notes"), [
      ["notes", [icon(ICONS.note),
        t("r.notes") + " · " + nNotes]],
      ["marks", [icon(ICONS.star),
        t("r.marks") + " · " + nMarks]],
      ["searches", [icon(ICONS.search),
        t("nt.searches") + " · " + searches.length]],
    ], tab, (k) => {
      tab = k;
      keepPick(NOTES_TAB, k);
      drawTabs();
      draw();
    }));
    // the newest first: notes only (bookmarks have
    // no date)
    sorts.replaceChildren(...(tab === "notes"
      ? [seg(t("nt.sort"), [["book", t("nt.bybook")],
        ["new", t("nt.newest")]], sort, (k) => {
        sort = k;
        keepPick(NOTES_SORT, k);
        drawTabs();
        draw();
      })] : []));
    const ph = t({ notes: "nt.find", marks: "nt.findm",
      searches: "nt.finds" }[tab]);
    find.placeholder = ph;
    find.setAttribute("aria-label", ph);
  };
  // the saved state again, after a change
  const reload = async () => {
    const d = await api("saved");
    books.splice(0, books.length, ...d.books);
    draw();
  };
  const noteItem = (b, n, withTitle) => {
    const li = h("li", { class: "nt-item" });
    const show = () => {
      const edit = btn(t("edit"), () => editing(),
        { class: "link-btn" });
      const del = btn(t("delete"), async () => {
        if (!confirm(t("r.delnote"))) return;
        try {
          await send("note", { name: b.name, i: n.i,
            delete: true });
        } catch (e) {
          return fail(e);
        }
        reload();
      }, { class: "link-btn" });
      li.replaceChildren(
        h("div", { class: "nt-meta" },
          h("span", {}, (withTitle ? b.title + " · "
            : "") + t("r.line", n.line)
            + (n.date ? " · " + n.date : "")),
          h("span", { class: "nt-btns" }, edit, del)),
        h("a", { class: "nt-open",
          href: lineHref(b.name, n.line) },
        quoteEl("span", "«" + n.quote + "»"),
        h("span", { class: "nt-text" }, n.text)));
    };
    const editing = () => {
      const box = h("textarea", { rows: "4",
        class: "nt-box", "aria-label": t("r.notebox") });
      box.value = n.text;
      const save = btn(t("save"), async () => {
        const text = box.value.trim();
        if (!text) return box.focus();
        try {
          await send("note", { name: b.name, i: n.i,
            text });
        } catch (e) {
          return fail(e);
        }
        reload();
      }, { class: "icon-btn primary" });
      const cancel = btn(t("cancel"), show);
      li.replaceChildren(
        h("div", { class: "nt-meta" },
          h("span", {}, t("r.line", n.line))),
        quoteEl("span", "«" + n.quote + "»"),
        box, h("div", { class: "nt-edit-btns" },
          cancel, save));
      box.focus();
    };
    show();
    return li;
  };
  const markItem = (b, m) => {
    const del = btn(t("remove"), async () => {
      try {
        await send("mark", { name: b.name,
          pos: m.pos });
      } catch (e) {
        return fail(e);
      }
      reload();
    }, { class: "link-btn" });
    return h("li", { class: "nt-item" },
      h("div", { class: "nt-meta" },
        h("span", {}, t("r.line", m.line)),
        h("span", { class: "nt-btns" }, del)),
      h("a", { class: "nt-open",
        href: lineHref(b.name, m.line) },
      quoteEl("span", m.text)));
  };
  // a saved search: opened, renamed, removed
  const searchItem = (x) => {
    const li = h("li", { class: "nt-item" });
    const again = () => {
      searches = searchesKept(SAVED_SEARCHES);
      drawTabs();
      draw();
    };
    const show = () => {
      const ren = btn(t("nt.rename"), () => naming(),
        { class: "link-btn" });
      const del = btn(t("remove"), () => {
        forgetSearch(SAVED_SEARCHES, x.href);
        again();
      }, { class: "link-btn" });
      li.replaceChildren(
        h("div", { class: "nt-meta" },
          h("span", {}, searchAbout(x.href)),
          h("span", { class: "nt-btns" }, ren, del)),
        h("a", { class: "nt-open", href: x.href },
          h("span", { class: "nt-text nt-q",
            lang: "hy" }, x.name || x.q),
          x.name ? h("span", { class: "nt-sq",
            lang: "hy" }, x.q) : null));
    };
    const naming = () => {
      const box = h("input", { type: "text",
        class: "nt-name", "aria-label": t("nt.rename") });
      box.value = x.name || x.q;
      const done = () => {
        renameSearch(x.href, box.value.trim());
        again();
      };
      box.addEventListener("keydown", (e) => {
        if (e.key === "Enter") done();
        if (e.key === "Escape") show();
      });
      li.replaceChildren(
        h("div", { class: "nt-meta" },
          h("span", {}, searchAbout(x.href))),
        box, h("div", { class: "nt-edit-btns" },
          btn(t("cancel"), show),
          btn(t("save"), done,
            { class: "icon-btn primary" })));
      box.focus();
      box.select();
    };
    show();
    return li;
  };
  const group = (b, items) => h("section",
    { class: "nt-book" },
    h("h2", {}, h("a", { lang: "hy",
      href: lineHref(b.name, 1) }, b.title),
    h("span", { class: "nt-count" },
      " · " + items.length)),
    h("ul", { class: "nt-items" }, items));
  const drawSearches = () => {
    sub.textContent = searches.length
      ? plural(searches.length, "search") : "";
    const fit = searches.filter((x) =>
      searchFits(x, q));
    list.replaceChildren(fit.length
      ? h("ul", { class: "nt-items" },
        fit.map(searchItem))
      : h("p", { class: "empty" }, t(searches.length
        ? "nt.none" : "nt.nosearch")));
    tools.hidden = !searches.length;
  };
  const draw = () => {
    if (tab === "searches") return drawSearches();
    const notes = tab === "notes";
    const n = notes ? nNotes : nMarks;
    const used = books.filter((b) =>
      (notes ? b.notes : b.marks).length).length;
    sub.textContent = n ? plural(n,
      notes ? "note" : "mark") + " · "
      + plural(used, "book") : "";
    const out = [];
    if (notes && sort === "new") {
      const all = [];
      for (const b of books) {
        for (const x of b.notes) {
          if (notesMatch(x, b, q)) all.push([b, x]);
        }
      }
      all.sort((x, y) => (y[1].date || "")
        .localeCompare(x[1].date || "")
        || y[0].seen - x[0].seen);
      if (all.length) {
        out.push(h("ul", { class: "nt-items" },
          all.map(([b, x]) => noteItem(b, x, true))));
      }
    } else {
      for (const b of books) {
        const items = (notes ? b.notes : b.marks)
          .filter((x) => notesMatch(x, b, q))
          .map((x) => notes ? noteItem(b, x, false)
            : markItem(b, x));
        if (items.length) out.push(group(b, items));
      }
    }
    if (!out.length) {
      out.push(h("p", { class: "empty" },
        n ? t("nt.none")
          : t(notes ? "r.nonotes" : "r.nomarks")));
    }
    list.replaceChildren(...out);
    tools.hidden = n === 0;
  };
  // where they are kept, and a way to sign in
  const hint = STATIC ? h("p", { class: "local-hint" },
    t(signedIn() ? "r.synced" : "r.local"),
    ACCOUNTS && !signedIn() ? " " : null,
    ACCOUNTS && !signedIn() ? btn(t("nt.signin"),
      () => accButton.click(),
      { class: "link-btn nt-signin" }) : null) : null;
  const down = btn("⤓ " + t("nt.down"),
    () => notesDownload(books, searches),
    { class: "link-btn nt-down" });
  drawTabs();
  draw();
  show(
    h("p", { class: "crumbs" },
      h("a", { href: "/" }, t("home"))),
    h("h1", {}, t("nav.notes")),
    sub, hint, tabs, tools, list,
    nNotes + nMarks + searches.length
      ? h("p", {}, down) : null);
}
