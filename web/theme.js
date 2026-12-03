// Set the theme, the book font and the paper before
// the page is drawn, so they do not flash: the theme
// picked with the button, or, until one is picked,
// the system's; the font and the paper from the text
// settings.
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
    if (v.font) {
      document.documentElement.dataset.font = v.font;
    }
    // the paper behind the pages (PAPERS in app.js)
    var papers = { papyrus: 1, parchment: 1,
      vellum: 1, candle: 1, darkbook: 1 };
    if (papers[v.paper]) {
      document.documentElement.dataset.paper =
        v.paper;
    }
  } catch (e) {}
})();
