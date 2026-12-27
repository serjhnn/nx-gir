// Set the theme, the book font and the paper before
// the page is drawn, so they do not flash: the theme
// picked with the button, or, until one is picked,
// the system's; the font, the paper and the ink from the
// text settings.
(function () {
  var t = null;
  try {
    t = localStorage.getItem("nxgir-theme");
  } catch (e) {}
  var ok = { light: 1, dark: 1, black: 1 };
  if (!ok[t]) {
    var dark = window.matchMedia &&
      matchMedia("(prefers-color-scheme: dark)").matches;
    t = dark ? "dark" : "light";
  }
  document.documentElement.dataset.theme = t;
  // the pages are the wide ones; a phone view
  // once kept by this browser is dropped
  document.documentElement.classList.add("wide");
  try {
    localStorage.removeItem("nxgir-phone");
  } catch (e) {}
  try {
    var v = JSON.parse(
      localStorage.getItem("nxgir-view") || "{}");
    // the interface's size (UI_SIZES in js/reader.js)
    var ui = { 80: 1, 90: 1, 115: 1, 130: 1 };
    if (ui[v.ui]) {
      document.documentElement.dataset.ui = v.ui;
    }
    if (v.font) {
      document.documentElement.dataset.font = v.font;
    }
    // the paper behind the pages (PAPERS in js/reader.js)
    var papers = { papyrus: 1, parchment: 1,
      vellum: 1, candle: 1, darkbook: 1 };
    if (papers[v.paper]) {
      document.documentElement.dataset.paper =
        v.paper;
    }
    // glass panels (view.glass in js/reader.js)
    if (v.glass === true) {
      document.documentElement.dataset.glass = "1";
    }
    // the ink of the letters (INKS in js/reader.js)
    var inks = { brown: 1, blue: 1, green: 1,
      red: 1, violet: 1, gray: 1 };
    if (inks[v.ink]) {
      document.documentElement.dataset.ink = v.ink;
    }
    // a book opened: the reader's layout (the rail,
    // the width for two columns) before the page is
    // drawn, so nothing moves when the app starts
    // (.to-read and .to-par in style.css; gone once
    // the reader is drawn, readingOn() in part.js)
    var read = /^\/[a-z]+\/read\//;
    if (read.test(location.pathname)) {
      var cl = document.documentElement.classList;
      cl.add("to-read");
      if (v.both === true && !v.stacked
        && !v.full) cl.add("to-par");
    }
  } catch (e) {}
})();
