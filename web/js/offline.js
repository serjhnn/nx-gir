// nx-gir web: the Offline page (/offline), the
// install and the service worker (web/sw.js).
// Loaded before app.js (index.html).
"use strict";

// -- offline --

// "Install app": the browser's own prompt, kept
// until the Offline page asks for it
let installPrompt = null;

window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  installPrompt = e;
});

window.addEventListener("appinstalled", () => {
  installPrompt = null;
});

// does this copy have a service worker (sw.js)? only
// the published site does
function hasWorker() {
  return STATIC && !!window.NXGIR_SW
    && "serviceWorker" in navigator;
}

// a message to the service worker, once it is there
function tellWorker(type) {
  if (!hasWorker()) return;
  navigator.serviceWorker.ready.then((reg) => {
    if (reg.active) reg.active.postMessage({ type });
  }).catch(() => {});
}

// who shows the state of the saved copy: a function
// of the Offline page while it is open
let offlineShow = null;

// the worker tells the state of the saved copy (in
// start())
function hearWorker() {
  if (!hasWorker()) return;
  navigator.serviceWorker.addEventListener("message",
    (e) => {
      const m = e.data;
      if (offlineShow && m && m.type === "state") {
        offlineShow(m);
      }
    });
}

// the published site keeps what you open, and a new
// build replaces the old one. The new build waits,
// warmed (sw.js), until the page asks for it: at
// once if it is there when the site opens and
// nothing has been touched yet, out of the reader;
// else the next page opened, not the reader's next
// part (takeBuild(), from route()). The page then
// loads anew when the new worker takes over.
let newBuild = null;
let touched = false;
// the page loads anew when a worker takes over:
// one was there when it opened, or it asked
let takeOver = false;
// how often a page left open looks for a new
// build: each LOOK ms while it is shown, and when
// it is shown again after LOOK_AGAIN ms
const LOOK = 30 * 60e3;
const LOOK_AGAIN = 10 * 60e3;

function startWorker() {
  if (!hasWorker()) return;
  takeOver = !!navigator.serviceWorker.controller;
  let reloading = false;
  navigator.serviceWorker.addEventListener(
    "controllerchange", () => {
      if (!takeOver || reloading) return;
      reloading = true;
      location.reload();
    });
  for (const ev of ["pointerdown", "keydown"]) {
    addEventListener(ev, () => {
      touched = true;
    }, { capture: true, once: true, passive: true });
  }
  navigator.serviceWorker.register(window.NXGIR_SW, {
    scope: "./", updateViaCache: "none" })
    .then((reg) => {
      const ready = () => {
        if (!navigator.serviceWorker.controller
          || !reg.waiting) return;
        newBuild = reg.waiting;
        if (!touched && !pageNow()
          .startsWith("/read/")) takeBuild();
      };
      reg.addEventListener("updatefound", () => {
        const w = reg.installing;
        if (!w) return;
        w.addEventListener("statechange", () => {
          if (w.state === "installed") ready();
        });
      });
      ready();
      let looked = Date.now();
      const look = () => {
        looked = Date.now();
        reg.update().catch(() => {});
      };
      look();
      setInterval(() => {
        if (!document.hidden) look();
      }, LOOK);
      document.addEventListener("visibilitychange",
        () => {
          if (!document.hidden
            && Date.now() - looked > LOOK_AGAIN) look();
        });
    }).catch(() => {});
}

// a new build waiting: the page asks for it and
// is loaded anew (controllerchange, above; by
// itself if that does not come). from: the page
// shown before, to: the one opened (route()): from
// a part of a book to another, not yet. True if
// the page is being loaded anew.
function takeBuild(from, to) {
  // offline: the build kept goes on (the new one
  // has not the books opened in the old)
  if (!newBuild || !navigator.onLine) return false;
  if (from && from.startsWith("read/")
    && to.startsWith("read/")) return false;
  takeOver = true;
  newBuild.postMessage({ type: "take" });
  newBuild = null;
  setTimeout(() => location.reload(), 3000);
  return true;
}

// saving every book is switched off for now (the
// button stays); SAVE in sw.js must match
const OFFLINE_SAVE = false;

// /settings: every setting of the reader on one
// page, with a few lines of a book that show them:
// the text (as in the reader's settings card), the
// font, the theme and the paper, and what only this
// page has (the bars while scrolling). Kept in this
// browser, as in the reader (saveView).
const SAMPLE = ["Էր թագաւորս այս քաջ, բարետեսիլ"
  + " եւ ահարկու, ողորմած եւ քաղցր ի վերայ"
  + " ամենեցուն։", "Որ էր որդի Աշոտոյ, եւ Աշոտ՝"
  + " որդի Աբասայ, եւ Աբաս՝ որդի Սմբատայ։"];

function settingsPage() {
  document.title = t("nav.settings") + " · " + NAME;
  const box = h("div", { class: "settings" });
  // a change: kept, shown on the page, drawn again
  const set = (change) => {
    Object.assign(view, change);
    saveView();
    applyView();
    draw();
  };
  // a switch: its name, and on or off
  const sw = (label, on, flip, note) => {
    const b = h("button", { type: "button",
      class: "set-row", role: "switch",
      "aria-checked": String(on) },
    h("span", { class: "set-name" }, label,
      note ? h("small", {}, note) : null),
    h("span", { class: "set-switch",
      "aria-hidden": "true" }));
    b.addEventListener("click", flip);
    return b;
  };
  // one of a few, side by side (the fonts, themes)
  const card = (sample, name, on, pick) => {
    const b = h("button", { type: "button",
      class: "font-opt set-opt", role: "radio",
      "aria-checked": String(on) }, sample,
    h("span", { class: "font-name" }, name));
    b.addEventListener("click", pick);
    return b;
  };
  const part = (title, ...kids) => h("section",
    { class: "set-part" }, h("h2", {}, title),
    ...kids);
  // signing in, on the published site: drawn by
  // js/account.js, loaded now
  const accBox = ACCOUNTS
    ? h("div", { class: "acc" }) : null;
  if (accBox) {
    accBox.append(h("p", { class: "acc-note" },
      t("acc.wait")));
    need("account").then(() => accountPart(accBox),
      () => accBox.replaceChildren(h("p",
        { class: "acc-note" }, t("acc.nonet"))));
  }
  const draw = () => {
    const n = view.size;
    const sample = h("div", { class: "text"
      + " set-sample" + (view.center ? " centered"
      : ""), lang: "hy" },
    SAMPLE.map((l) => h("p", {}, l)));
    sample.style.setProperty("--text-size",
      textSize());
    sample.style.setProperty("--text-line",
      LINES[view.line]);
    const dimmed = () => sample.style.setProperty(
      "--text-dim", view.dim + "%");
    dimmed();
    const spacing = h("div", { class: "seg",
      role: "group", "aria-label": t("set.spacing") });
    LINES.forEach((_, i) => spacing.append(btn(
      String(i + 1), () => set({ line: i }), {
        "aria-pressed": String(view.line === i) })));
    const ui = h("div", { class: "seg",
      role: "group", "aria-label": t("set.uisize") });
    UI_SIZES.forEach((p, i) => ui.append(btn(
      p + "%", () => set({ ui: i }), {
        "aria-pressed": String(view.ui === i) })));
    const fonts = h("div", { class: "set-grid",
      role: "radiogroup", "aria-label": t("r.font") },
    FONTS.map((f, i) => card(h("span", {
      class: "font-sample", "data-font": f,
      lang: "hy" }, t("r.fontsample")),
    FONT_NAMES[f], view.font === i,
    () => set({ font: i }))));
    const inks = h("div", { class: "set-grid",
      role: "radiogroup", "aria-label": t("r.ink") },
    INKS.map((k, i) => card(h("span", {
      class: "font-sample ink-sample", "data-ink": k,
      lang: "hy" }, t("r.fontsample")),
    t("ink." + k), view.ink === i,
    () => set({ ink: i }))));
    const picked = themePicked();
    const plain = PAPERS.indexOf("plain");
    // one list, one choice (as in the theme menu): a
    // theme on plain paper, or a paper
    const themes = h("div", { class: "set-grid",
      role: "group",
      "aria-label": t("theme.themes") },
    ["system"].concat(THEMES).map((k) => card(
      h("span", { class: "theme-sample",
        "data-sample": k },
      icon(ICONS[THEME_ICONS[k]])),
      t("theme." + k),
      view.paper === plain && picked === k,
      () => {
        setPaper(plain);
        setTheme(k);
        draw();
      })).concat(
      PAPERS.map((k, i) => k === "plain" ? null
        : card(h("span", {
          class: "paper-sample", "data-paper": k },
        icon(ICONS[PAPER_ICONS[k]])), t("paper." + k),
        view.paper === i,
        () => setPaper(i) || draw()))
        .filter(Boolean)));
    box.replaceChildren(
      ...(accBox ? [part(t("acc.h"), accBox)] : []),
      sample,
      part(t("r.text"),
        h("div", { class: "set-line" },
          h("span", { class: "set-name" },
            t("set.size")),
          h("span", { class: "set-size" },
            btn("A−", () => set({ size: n - 1 }), {
              "aria-label": t("r.smaller"),
              disabled: n === 0 ? "" : null }),
            btn("A+", () => set({ size: n + 1 }), {
              "aria-label": t("r.bigger"),
              disabled: n === SIZES.length - 1
                ? "" : null }))),
        h("div", { class: "set-line" },
          h("span", { class: "set-name" },
            t("set.spacing")), spacing),
        h("div", { class: "set-line" },
          h("span", { class: "set-name" },
            t("r.dim")), dimSlider(dimmed)),
        sw(t("r.center"), view.center,
          () => set({ center: !view.center })),
        sw(t("r.sent"), view.sentences,
          () => set({ sentences: !view.sentences })),
        sw(t("r.width"), view.full,
          () => set({ full: !view.full })),
        sw(t("r.paged"), paged(),
          () => set({ paged: !paged() })),
        sw(t("r.under"), view.stacked,
          () => set({ stacked: !view.stacked }),
          t("set.undernote"))),
      part(t("set.ui"),
        h("div", { class: "set-line" },
          h("span", { class: "set-name" },
            t("set.uisize"),
            h("small", {}, t("set.uinote"))), ui),
        sw(t("set.glass"), view.glass,
          () => set({ glass: !view.glass }),
          t("set.glassnote"))),
      part(t("r.font"), fonts),
      part(t("r.ink"), inks),
      part(t("theme.themes"), themes),
      part(t("set.reading"),
        sw(t("r.bars"), view.hideBars,
          () => set({ hideBars: !view.hideBars }),
          t("set.barsnote")),
        TTS_ON ? sw(t("set.tts"), view.tts,
          () => set({ tts: !view.tts }),
          t("set.ttsnote")) : null),
      // the site's numbers: its own page
      part(t("set.site"),
        h("a", { class: "set-row",
          href: "/stats" },
        h("span", { class: "set-name" },
          t("nav.stats"),
          h("small", {}, t("set.statsnote"))),
        h("span", { "aria-hidden": "true" }, "›")),
        // books kept for reading offline, where the
        // browser can (not in the menus)
        hasWorker() ? h("a", { class: "set-row",
          href: "/offline" },
        h("span", { class: "set-name" },
          t("nav.offline"),
          h("small", {}, t("off.save"))),
        h("span", { "aria-hidden": "true" }, "›"))
          : null,
        // the admin's page, for the admin only
        // (isAdmin(), js/admin.js)
        isAdmin() ? h("a", { class: "set-row",
          href: "/admin" },
        h("span", { class: "set-name" },
          t("ad.h1"), h("small", {}, t("ad.note"))),
        h("span", { "aria-hidden": "true" }, "›"))
          : null),
      h("p", { class: "local-hint" }, t("set.kept")));
  };
  draw();
  // back to the book, if the page came from it
  const back = prevHash.startsWith("read/")
    ? h("a", { class: "icon-btn set-back",
      href: "/" + prevHash }, icon(ICONS.back),
    t("set.back")) : null;
  show(h("p", { class: "crumbs" },
    h("a", { href: "/" }, t("home"))),
  h("h1", {}, t("nav.settings")),
  h("p", { class: "sub" }, t("set.sub")),
  back, box);
}

// /offline: install the app, save every book in
// this browser, or download the site as a file
async function offlinePage() {
  document.title = t("nav.offline") + " · " + NAME;
  const head = [
    h("p", { class: "crumbs" },
      h("a", { href: "/" }, t("home"))),
    h("h1", {}, t("off.h1")),
  ];
  if (!hasWorker()) {
    show(...head, h("p", { class: "sub" },
      t("off.here")));
    return;
  }
  const info = await json("offline.json")
    .catch(() => null);
  const mb = info ? size(info.files.reduce(
    (n, f) => n + f[1], 0)) : t("off.about");
  // the zip is not built now (build-site.py --zip)
  const zip = window.NXGIR_DOWNLOAD
    ? await json("download.json").catch(() => null)
    : null;
  const status = h("p", { class: "sub", role: "status" });
  const btn = h("button", { type: "button",
    class: "icon-btn primary" }, t("off.save"));
  let now = { want: false };
  let poll = 0;
  btn.addEventListener("click", () => {
    if (now.complete) {
      tellWorker("clear");
    } else {
      if (navigator.storage && navigator.storage.persist) {
        navigator.storage.persist().catch(() => {});
      }
      tellWorker("save");
    }
  });
  offlineShow = (st) => {
    if (!document.body.contains(status)) return;
    if (!OFFLINE_SAVE) return;
    now = st;
    const pct = st.total
      ? Math.round(100 * st.done / st.total) : 0;
    btn.disabled = st.busy || !OFFLINE_SAVE;
    // the worker can be stopped by the browser, or its
    // last message lost: ask again until it is done
    clearTimeout(poll);
    if (st.busy) {
      poll = setTimeout(() => tellWorker("status"), 2000);
    }
    if (st.busy && !st.total) {
      status.textContent = t("off.list");
      btn.textContent = t("off.saving");
    } else if (st.busy) {
      status.textContent = t("off.busy", st.done,
        st.total, pct);
      btn.textContent = t("off.saving");
    } else if (st.complete) {
      status.textContent = t("off.done", st.total);
      btn.textContent = t("off.remove");
    } else if (st.want) {
      status.textContent = t("off.part", st.done,
        st.total);
      btn.textContent = t("off.go");
    } else {
      status.textContent = t("off.nothing");
      btn.textContent = t("off.save");
    }
  };
  if (!OFFLINE_SAVE) {
    status.textContent = t("off.offnow");
    btn.disabled = true;
  } else {
    tellWorker("status");
  }
  const how = installPrompt
    ? h("button", { type: "button",
      class: "icon-btn primary" }, t("off.install"))
    : h("p", {}, t("off.how"));
  if (installPrompt) {
    how.addEventListener("click", async () => {
      installPrompt.prompt();
      await installPrompt.userChoice;
      installPrompt = null;
      how.remove();
    });
  }
  show(
    ...head,
    h("p", { class: "sub" }, t("off.ways", zip ? 3 : 2)),
    h("h2", { class: "tl-next" }, t("off.h_app")),
    h("p", {}, t("off.app")),
    how,
    h("h2", { class: "tl-next" }, t("off.h_save")),
    h("p", {}, t("off.books", mb)),
    status,
    h("p", {}, btn),
    zip ? [
      h("h2", { class: "tl-next" }, t("off.h_zip")),
      h("p", {}, t("off.zip1", size(zip.bytes)),
        h("code", {}, "python3 serve.py"),
        t("off.zip2")),
      h("p", {}, h("a", { class: "icon-btn",
        href: window.NXGIR_DOWNLOAD, download: "" },
      t("off.dl")))] : null
  );
}
