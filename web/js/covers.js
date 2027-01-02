// nx-gir web: the Library's book covers, baked into one
// picture, and its views.
// Part of app.js, split (notes/app-js-split.md).
"use strict";

// -- covers baked into one picture --
// A cover's leather (its color and the tiles of
// noise over it: --scratch, --wear, --mottle,
// --grain, each from its own place) is many
// semi-transparent SVG layers, slow to draw on every
// scroll (notes/covers.md, measured with
// scripts/measure-covers.js). So, as a cover comes
// near the screen, they are drawn once into one
// opaque picture (--baked, .baked in style.css), as
// bakePaper() does for the papers, and kept while
// the page is open. Until then, or if it fails, the
// layers are drawn as they are.

// [variable, its size (or the variable of its size),
// the variables of its place], bottom one first
const COVER_TILES = [
  ["--grain", "--grain-size", "--gx", "--gy"],
  ["--mottle", 300, "--mx", "--my"],
  ["--wear", "--wear-size", "--wx", "--wy"],
  ["--scratch", 200, "--mx", "--gy"],
];
// a tile drawn once at its size: src+px -> canvas
const coverTiles = new Map();
// a baked cover: id, color, size -> data: URL
const coverBaked = new Map();
let coverSeen = null;

async function coverTile(src, size, px) {
  const key = src + "|" + size + "|" + px;
  if (!coverTiles.has(key)) {
    coverTiles.set(key, (async () => {
      const im = new Image();
      im.src = src;
      await im.decode();
      const c = document.createElement("canvas");
      c.width = c.height = Math.round(size * px);
      c.getContext("2d").drawImage(im, 0, 0,
        c.width, c.height);
      return c;
    })());
  }
  return coverTiles.get(key);
}

// baked covers kept for the next visit, on the
// published site only (a build of its own: its
// style.css, so a new build bakes them again; the
// service worker also clears other builds' caches)
let coverStore;

function coverCache() {
  if (coverStore === undefined) {
    coverStore = null;
    if (STATIC && BUILD && "caches" in window) {
      const name = "nxgir-covers-" + BUILD;
      coverStore = caches.open(name).then(async (c) => {
        for (const k of await caches.keys()) {
          if (k.startsWith("nxgir-covers-")
            && k !== name) caches.delete(k);
        }
        return c;
      }).catch(() => null);
    }
  }
  return coverStore;
}

function coverUrl(key) {
  return "/covers-baked/" + encodeURIComponent(key);
}

async function keptCover(key) {
  try {
    const c = await coverCache();
    const r = c && await c.match(coverUrl(key));
    return r ? await r.text() : null;
  } catch (e) {
    return null;
  }
}

async function keepCover(key, url) {
  try {
    const c = await coverCache();
    if (c) await c.put(coverUrl(key), new Response(url));
  } catch (e) {}
}

// covers baked by the build, as files
// (scripts/bake-covers.py): NXGIR_COVERS is their
// folder, with covers/<theme>/<book id>.webp; the
// published site only. The art of a cover without
// its words, which stay text over it
const COVERS = window.NXGIR_COVERS || "";
// the size they are baked at (CSS px, and twice as
// many pixels): the largest cover, others scaled
const COVER_W = 120;
const COVER_PX = 2;

// a cover's file: light, or dark where its wear is
// darker and it is dimmed (style.css, --dim)
function coverFile(el, css) {
  const dark = parseFloat(css.getPropertyValue(
    "--dim")) > 0;
  return COVERS + (dark ? "dark/" : "light/")
    + el.dataset.id + ".webp";
}

// a baked picture shown on a cover, its words
// over it
function showBaked(el, url) {
  el.style.setProperty("--baked", "url(" + url + ")");
  el.classList.add("baked");
  el.classList.remove("wait");
}

async function bakeCover(el) {
  const art = el.firstElementChild;
  const w = el.clientWidth;
  const ht = el.clientHeight;
  if (!art) return;
  // not shown yet (a tab not open): when it is
  if (!w || !ht) {
    coverSeen.observe(el);
    return;
  }
  const css = getComputedStyle(art);
  // its file: asked for at once (the browser fetches
  // and decodes it off the page's work), drawn here
  // only if there is none; the small covers of the
  // Library's rows are plainer (style.css), drawn
  if (COVERS && !el.dataset.drawn
    && !el.closest(".lib-panes:not(.grid)")) {
    const im = new Image();
    im.src = coverFile(el, css);
    im.decode().then(() => showBaked(el, im.src), () => {
      el.dataset.drawn = "1";
      coverQueue.push(el);
      bakeNext();
    });
    return;
  }
  const color = css.backgroundColor;
  const px = Math.min(2, devicePixelRatio || 1);
  const key = [el.dataset.id, color, w, ht, px]
    .join("|");
  if (!coverBaked.has(key)) {
    const kept = await keptCover(key);
    if (kept) coverBaked.set(key, kept);
  }
  if (!coverBaked.has(key)) {
    const c = await drawCover(el, w, ht, px);
    // opaque: a JPEG, quicker to make than a WebP
    coverBaked.set(key, c.toDataURL("image/jpeg",
      0.9));
    keepCover(key, coverBaked.get(key));
  }
  showBaked(el, coverBaked.get(key));
}

// a cover's art (not its words) on a canvas of w x
// ht CSS px, px pixels each: the leather, its
// textures, its color, its light (coverLight()),
// its gold frame (coverFrame()) and its wear
// (coverWear()); also what the build bakes
// (scripts/bake-covers.js)
async function drawCover(el, w, ht, px) {
  const art = el.firstElementChild;
  const css = getComputedStyle(art);
  const c = document.createElement("canvas");
  c.width = Math.round(w * px);
  c.height = Math.round(ht * px);
  const g = c.getContext("2d");
  g.fillStyle = css.backgroundColor;
  g.fillRect(0, 0, c.width, c.height);
  const num = (v) => parseFloat(
    css.getPropertyValue(v)) || 0;
  for (const [v, size, x, y] of COVER_TILES) {
    const [layer] = svgLayers(
      css.getPropertyValue(v));
    if (!layer) continue;
    const s = typeof size === "number" ? size
      : num(size);
    if (!s) continue;
    const tile = await coverTile(layer.src, s, px);
    // tiles from the layer's place, as CSS repeats
    // them both ways
    const x0 = (num(x) % s) - s;
    const y0 = (num(y) % s) - s;
    for (let tx = x0; tx < w; tx += s) {
      for (let ty = y0; ty < ht; ty += s) {
        g.drawImage(tile, tx * px, ty * px,
          s * px, s * px);
      }
    }
  }
  coverLight(g, css, w, ht, px);
  await coverFrame(g, art, css, w, ht, px);
  coverWear(g, css, w, ht, px);
  return c;
}

// the light of a cover (--l-shade, --l-patina,
// --l-light, --l-sun, --l-spine, --l-dim in
// style.css, the same numbers), bottom one first
function coverLight(g, css, w, h, px) {
  const v = (k) => parseFloat(
    css.getPropertyValue(k)) || 0;
  const rgb = css.getPropertyValue("--rubc").trim()
    .split(/\s+/).join(",");
  g.save();
  g.scale(px, px);
  // an ellipse at (cx, cy), radii rx, ry, from color
  // a to nothing at stop
  const oval = (cx, cy, rx, ry, stops) => {
    g.save();
    g.translate(cx, cy);
    g.scale(rx, ry);
    const gr = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    for (const [at, c] of stops) gr.addColorStop(at, c);
    g.fillStyle = gr;
    g.fillRect(-4, -4, 8, 8);
    g.restore();
  };
  const lin = (x0, y0, x1, y1, stops) => {
    const gr = g.createLinearGradient(x0, y0, x1, y1);
    for (const [at, c] of stops) gr.addColorStop(at, c);
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
  };
  oval(0.8 * w, 1.1 * h, 1.2 * w, 0.8 * h,
    [[0, "rgba(0,0,0,0.3)"], [0.6, "rgba(0,0,0,0)"]]);
  // farthest-corner: 0.55 * sqrt(2) of the sides
  oval(0.55 * w, 0.45 * h, 0.778 * w, 0.778 * h,
    [[0.5, "rgba(0,0,0,0)"], [1, "rgba(0,0,0,0.22)"]]);
  oval(v("--lx") / 100 * w || 0.3 * w,
    v("--ly") / 100 * h || 0.15 * h, 1.3 * w, 0.9 * h,
    [[0, "rgba(255,255,255,0.16)"],
      [0.6, "rgba(255,255,255,0)"]]);
  lin(0, 0, 0, h, [
    [0, "rgba(" + rgb + "," + v("--sun") * 0.22 + ")"],
    [0.26, "rgba(" + rgb + ",0)"]]);
  lin(0, 0, w, 0, [[0, "rgba(0,0,0,0.5)"],
    [0.015, "rgba(0,0,0,0.15)"],
    [0.035, "rgba(255,255,255,0.16)"],
    [0.055, "rgba(255,255,255,0.05)"],
    [0.075, "rgba(0,0,0,0.18)"],
    [0.096, "rgba(0,0,0,0.38)"],
    [0.106, "rgba(255,255,255,0.1)"],
    [0.13, "rgba(255,255,255,0)"]]);
  const dim = v("--dim");
  if (dim) {
    g.fillStyle = "rgba(0,0,0," + dim + ")";
    g.fillRect(0, 0, w, h);
  }
  g.restore();
}

// the wear of a cover (.cv-art::after in style.css,
// the same numbers), drawn into its baked picture
// in place of that layer: the corners of the
// fore-edge, the thumb's place, the spine's hinge,
// the bottom edge and a glow along the edges
function coverWear(g, css, w, h, px) {
  const v = (k) => css.getPropertyValue(k).trim();
  const rub = parseFloat(v("--rub")) || 0;
  const cs = parseFloat(v("--cs")) || 1;
  const th = (parseFloat(v("--th")) || 56) / 100;
  const rgb = v("--rubc").split(/\s+/).join(",");
  const col = (a) => "rgba(" + rgb + "," + a + ")";
  g.save();
  g.scale(px, px);
  const diag = Math.hypot(w, h);
  // a corner: a circle fading out
  const corner = (x, y, a, r) => {
    const gr = g.createRadialGradient(x, y, 0, x, y,
      r * diag);
    gr.addColorStop(0, col(a));
    gr.addColorStop(1, col(0));
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
  };
  corner(w, 0, rub * 0.5, cs * 0.18);
  corner(w, h, rub * 0.55, cs * 0.21);
  corner(0, h, rub * 0.25, cs * 0.12);
  // the thumb: an ellipse on the fore-edge
  g.save();
  g.translate(w, th * h);
  g.scale(0.1 * w, 0.16 * h);
  const t = g.createRadialGradient(0, 0, 0, 0, 0, 1);
  t.addColorStop(0, col(rub * 0.3));
  t.addColorStop(1, col(0));
  g.fillStyle = t;
  g.fillRect(-1, -1, 2, 2);
  g.restore();
  // the hinge and the bottom edge
  const hinge = g.createLinearGradient(0, 0, w, 0);
  hinge.addColorStop(0.09, col(0));
  hinge.addColorStop(0.105, col(rub * 0.22));
  hinge.addColorStop(0.125, col(0));
  g.fillStyle = hinge;
  g.fillRect(0, 0, w, h);
  const foot = g.createLinearGradient(0, h, 0, 0);
  foot.addColorStop(0, col(rub * 0.35));
  foot.addColorStop(0.035, col(0));
  g.fillStyle = foot;
  g.fillRect(0, 0, w, h);
  // a glow along the edges and a fine line
  const b = rub * 8;
  if (b) {
    for (const [x0, y0, x1, y1] of [[0, 0, b, 0],
      [w, 0, w - b, 0], [0, 0, 0, b],
      [0, h, 0, h - b]]) {
      const e = g.createLinearGradient(x0, y0, x1, y1);
      e.addColorStop(0, col(rub * 0.25));
      e.addColorStop(1, col(0));
      g.fillStyle = e;
      g.fillRect(0, 0, w, h);
    }
  }
  g.strokeStyle = col(rub * 0.25);
  g.lineWidth = 1;
  g.strokeRect(0.5, 0.5, w - 1, h - 1);
  g.restore();
}

// the gold frame of a cover (.cv-art::before), as
// the browser has resolved it (its place, borders,
// outline, colors, opacity and the mask of worn
// gold), drawn into its baked picture in place of
// that layer: a mask is slow to draw on scrolling
async function coverFrame(g, art, css, w, h, px) {
  // (hidden while it waits, .wait: its values are
  // there all the same)
  const f = getComputedStyle(art, "::before");
  if (f.content === "none") return;
  const n = (k) => parseFloat(f[k]) || 0;
  const c = document.createElement("canvas");
  c.width = g.canvas.width;
  c.height = g.canvas.height;
  const l = c.getContext("2d");
  l.scale(px, px);
  const x = n("left");
  const y = n("top");
  const bw = w - x - n("right");
  const bh = h - y - n("bottom");
  // a strip of gold, with a shadow above it
  const strip = (sx, sy, sw, sh, color) => {
    l.fillStyle = "rgba(0,0,0,0.45)";
    l.fillRect(sx, sy - 0.6, sw, sh);
    l.fillStyle = color;
    l.fillRect(sx, sy, sw, sh);
  };
  // the four sides: their width, color, style
  const sides = ["Top", "Right", "Bottom", "Left"]
    .map((k) => ({ k, wd: n("border" + k + "Width"),
      color: f["border" + k + "Color"],
      dbl: f["border" + k + "Style"] === "double" }));
  for (const sd of sides) {
    if (!sd.wd) continue;
    // double: two lines, each a third of the width
    const parts = sd.dbl
      ? [[0, sd.wd / 3], [sd.wd * 2 / 3, sd.wd / 3]]
      : [[0, sd.wd]];
    for (const [o, t] of parts) {
      if (sd.k === "Top") strip(x, y + o, bw, t, sd.color);
      if (sd.k === "Bottom") {
        strip(x, y + bh - o - t, bw, t, sd.color);
      }
      if (sd.k === "Left") strip(x + o, y, t, bh, sd.color);
      if (sd.k === "Right") {
        strip(x + bw - o - t, y, t, bh, sd.color);
      }
    }
  }
  // an outline inside the border (a negative offset)
  const ow = n("outlineWidth");
  if (ow && f.outlineStyle !== "none") {
    const off = n("outlineOffset");
    const ox = x - off - ow;
    const oy = y - off - ow;
    const ow2 = bw + 2 * (off + ow);
    const oh2 = bh + 2 * (off + ow);
    const oc = f.outlineColor;
    strip(ox, oy, ow2, ow, oc);
    strip(ox, oy + oh2 - ow, ow2, ow, oc);
    strip(ox, oy, ow, oh2, oc);
    strip(ox + ow2 - ow, oy, ow, oh2, oc);
  }
  // the worn gold: only where the mask lets it be
  const [mask] = svgLayers(f.webkitMaskImage
    || f.maskImage || "");
  if (mask) {
    const s = 90;
    const tile = await coverTile(mask.src, s, px);
    l.setTransform(1, 0, 0, 1, 0, 0);
    l.globalCompositeOperation = "destination-in";
    const num = (k) => parseFloat(
      css.getPropertyValue(k)) || 0;
    const x0 = (num("--gx") % s) - s;
    const y0 = (num("--wy") % s) - s;
    // the mask covers the whole picture
    const m = document.createElement("canvas");
    m.width = c.width;
    m.height = c.height;
    const mg = m.getContext("2d");
    for (let tx = x0; tx < w; tx += s) {
      for (let ty = y0; ty < h; ty += s) {
        mg.drawImage(tile, tx * px, ty * px,
          s * px, s * px);
      }
    }
    l.drawImage(m, 0, 0);
  }
  g.save();
  g.globalAlpha = parseFloat(f.opacity) || 1;
  g.drawImage(c, 0, 0);
  g.restore();
}

// bake a cover when it comes near the screen; until
// then it is only its color (.wait), not drawn twice
function watchCover(el) {
  if (!("IntersectionObserver" in window)) return;
  el.classList.add("wait");
  if (!coverSeen) {
    coverSeen = new IntersectionObserver((es) => {
      for (const e of es) {
        if (!e.isIntersecting) continue;
        coverSeen.unobserve(e.target);
        coverQueue.push(e.target);
      }
      bakeNext();
    }, { rootMargin: "1000px 0px" });
    // another theme or view: another color or size,
    // baked again
    const again = () => rebakeCovers();
    matchMedia("(prefers-color-scheme: dark)")
      .addEventListener("change", again);
    new MutationObserver(again).observe(
      document.documentElement,
      { attributes: true,
        attributeFilter: ["data-theme"] });
  }
  coverSeen.observe(el);
}

// the covers of a shelf to swipe sideways
// (coverRow() in js/home.js): all baked as the
// shelf comes near the screen, since watchCover()
// looks only above and below it, and a cover at
// the side would be baked while it is swiped in
function watchShelf(row) {
  if (!("IntersectionObserver" in window)) return;
  const near = new IntersectionObserver((es) => {
    if (!es.some((e) => e.isIntersecting)) return;
    near.disconnect();
    for (const el of row.querySelectorAll(
      ".cover.wait")) {
      if (coverSeen) coverSeen.unobserve(el);
      if (!coverQueue.includes(el)) {
        coverQueue.push(el);
      }
    }
    bakeNext();
  }, { rootMargin: "1000px 0px" });
  near.observe(row);
}

// the covers to bake, one at a time when the page
// is idle, so scrolling does not wait for them
const coverQueue = [];
let coverPump = false;

function bakeNext() {
  if (coverPump || !coverQueue.length) return;
  coverPump = true;
  const idle = window.requestIdleCallback
    || ((f) => setTimeout(() => f(null), 16));
  // idle time, or at most 100 ms of waiting; as
  // many as fit in it (one at least)
  idle(async (d) => {
    do {
      const el = coverQueue.shift();
      // if it cannot be baked, its layers as they are
      if (el && el.isConnected) {
        await bakeCover(el).catch(() => {
          el.classList.remove("wait");
        });
      }
    } while (coverQueue.length && d
      && d.timeRemaining() > 10);
    coverPump = false;
    bakeNext();
  }, { timeout: 100 });
}

function rebakeCovers() {
  for (const el of document.querySelectorAll(
    ".cover.baked")) {
    el.classList.remove("baked");
    el.style.removeProperty("--baked");
    watchCover(el);
  }
}

// What the Library's filters let through. f is
// {kind, lang, state}: "" for any; lang also "none"
// (no translation) or a translation's folder; state a
// status of the least reviewed part (lib.st.*).
// kind: a book's; trs: its translations as
// trKey() writes them.
function shelfFits(kind, trs, f) {
  if (f.kind && kind !== f.kind) return false;
  if (!f.lang && !f.state) return true;
  const has = trs ? trs.split(" ").map(
    (x) => x.split(":")) : [];
  // no translation has no state
  if (f.lang === "none") return !f.state && !has.length;
  return has.some(([lang, st]) =>
    (!f.lang || lang === f.lang)
    && (!f.state || st === f.state));
}

// a book's translations, for shelfFits(): "folder:state
// folder:state", state "other" for one not ours
function trKey(b) {
  return Object.entries(b.tr || {}).map(
    ([k, x]) => k + ":" + (x.state || "other"))
    .join(" ");
}

// the Library's filters above the shelf: the kinds and
// the translations, two drop-downs side by side. They
// work together: a book shows when both let it through
// (shelfFits()). refilter() after books are added
// (laterGroups()).
function libraryFilters(data, names) {
  const f = { kind: "", lang: "", state: "" };
  const box = h("div", { class: "lib-filters" });
  const none = h("p", { class: "lib-nomatch",
    lang: LANG, hidden: "" }, t("lib.nomatch"));
  const apply = () => {
    const pane = box.parentElement;
    if (!pane) return;
    let shown = false;
    for (const li of pane.querySelectorAll(
      "li[data-kind]")) {
      li.hidden = !shelfFits(li.dataset.kind,
        li.dataset.tr, f);
      shown = shown || !li.hidden;
    }
    for (const sec of pane.querySelectorAll(
      ".author")) {
      sec.hidden = !sec.querySelector(
        "li[data-kind]:not([hidden])");
    }
    none.hidden = shown;
  };
  box.refilter = apply;
  box.append(kindChips(data, names, f, apply),
    transChips(data, f, apply), none);
  return box;
}

// a drop-down (details) that a tap outside it shuts
function dropDown(cls, now, panel) {
  const drop = h("details", { class: cls, lang: LANG },
    h("summary", {}, now, icon(ICONS.down, "chev")),
    panel);
  const shut = (e) => {
    if (!drop.isConnected) {
      document.removeEventListener("click", shut);
    } else if (!e.composedPath().includes(drop)) {
      // the path, not the target: a chip drawn again
      // on its tap is no longer in the drop-down
      drop.open = false;
    }
  };
  document.addEventListener("click", shut);
  return drop;
}

// the kinds of the Library's books: a drop-down
// (details) whose button names the kind shown, and
// in it chips of the kinds' colors with how many,
// "all" first; a chip sets f.kind (libraryFilters())
function kindChips(data, names, f, changed) {
  const count = {};
  let total = 0;
  for (const a of data.authors) {
    for (const b of a.books) {
      if (!b.kind) continue;
      count[b.kind] = (count[b.kind] || 0) + 1;
      total += 1;
    }
  }
  const list = h("div", { class: "kinds",
    role: "group", "aria-label": t("lib.kinds") });
  const now = h("span", { class: "kind-now" });
  const drop = dropDown("kind-drop", now, list);
  const chip = (id, name, n) => {
    const c = h("button", { type: "button",
      class: "kind", "aria-pressed": "false" },
    id ? h("span", { class: "dot",
      "aria-hidden": "true" }) : null, name,
    h("span", { class: "count" }, String(n)));
    if (id) c.dataset.k = id;
    c.addEventListener("click", () => {
      show(id);
      changed();
      drop.open = false;
    });
    list.append(c);
  };
  const show = (on) => {
    f.kind = on;
    for (const c of list.children) {
      c.setAttribute("aria-pressed",
        String((c.dataset.k || "") === on));
    }
    // the button: the kind shown, in its color
    const dot = h("span", { class: "dot",
      "aria-hidden": "true" });
    if (on) dot.dataset.k = on;
    now.replaceChildren(dot,
      on ? names[on] : t("lib.allkinds"),
      h("span", { class: "count" },
        String(on ? count[on] : total)));
  };
  chip("", t("lib.allkinds"), total);
  for (const k of data.kinds || []) {
    if (count[k.id]) chip(k.id, names[k.id], count[k.id]);
  }
  show("");
  return drop;
}

// the translations of the Library's books: a drop-down
// whose button names the choice, and in it the
// languages (the marks of the covers, how many
// books) and the states, each group with "any"
// first; they set f.lang and f.state
// (libraryFilters()). The counts are of the books
// the other group lets through, and a choice with
// none is not offered.
function transChips(data, f, changed) {
  const keys = data.authors.flatMap(
    (a) => a.books.map(trKey));
  const n = (lang, state) => keys.filter(
    (k) => shelfFits("", k, { lang, state })).length;
  const langs = PAGED.slice(1).filter(
    (x) => keys.some((k) => k.includes(x + ":")));
  const mark = (folder) => h("span", {
    class: "tr-mark", "aria-hidden": "true" },
  t("lib.lang." + folder));
  const dot = (st) => h("span", { class: "tr-dot",
    "data-st": st, "aria-hidden": "true" });
  const state = (st) => h("span", { class: "tr-st" },
    t("lib.st." + st));
  const now = h("span", { class: "kind-now" });
  const panel = h("div", { class: "kinds tr-panel",
    role: "group", "aria-label": t("lib.trs") });
  const drop = dropDown("kind-drop tr-drop", now, panel);
  const option = (group, value, inner, k) => {
    const on = f[group] === value;
    const off = !on && value !== "" && (!k
      || (group === "state" && f.lang === "none"));
    const c = h("button", { type: "button",
      class: "kind", "aria-pressed": String(on),
      disabled: off ? "" : null }, inner,
    h("span", { class: "count" }, String(k)));
    c.addEventListener("click", () => {
      f[group] = value;
      if (f.lang === "none") f.state = "";
      draw();
      changed();
    });
    return c;
  };
  const row = (...chips) => h("div",
    { class: "tr-row" }, ...chips);
  const draw = () => {
    const any = t("lib.f.any");
    panel.replaceChildren(
      h("h4", {}, t("lib.f.lang")),
      row(option("lang", "", any, n("", f.state)),
        ...langs.map((x) => option("lang", x,
          [mark(x), t("shelf." + x)], n(x, f.state))),
        option("lang", "none", t("lib.f.none"),
          n("none", ""))),
      h("h4", {}, t("lib.f.state")),
      row(option("state", "", any, n(f.lang, "")),
        ...["machine", "review", "reviewed"].map(
          (st) => option("state", st, [dot(st), state(st)],
            n(f.lang, st)))),
      h("p", { class: "tr-note" }, t("lib.f.note")));
    // the button: the choice, and how many books
    const all = !f.lang && !f.state;
    now.replaceChildren(...[
      all ? h("span", { class: "dot",
        "aria-hidden": "true" }) : null,
      all ? t("lib.alltr") : null,
      f.lang === "none" ? t("lib.f.none") : null,
      f.lang && f.lang !== "none"
        ? [mark(f.lang), t("shelf." + f.lang)] : null,
      f.state ? [dot(f.state), state(f.state)] : null,
      h("span", { class: "count" },
        String(n(f.lang, f.state)))]
      .flat().filter((x) => x != null));
    drop.classList.toggle("on", !all);
  };
  draw();
  return drop;
}

// the Library as covers or as rows; kept in this
// browser, covers at first
const LIB_VIEW = "nxgir-library-view";

function libraryView() {
  try {
    return localStorage.getItem(LIB_VIEW) === "rows"
      ? "rows" : "covers";
  } catch (e) {
    return "covers";
  }
}

// the two buttons that switch the view of body
function viewSwitch(body) {
  const box = h("div", { class: "lib-view",
    role: "group", "aria-label": t("lib.view") });
  const set = (v, keep) => {
    const was = body.classList.contains("grid");
    body.classList.toggle("grid", v === "covers");
    // the covers' size changed: bake them again
    if (keep && was !== (v === "covers")) {
      rebakeCovers();
    }
    for (const b of box.children) {
      b.setAttribute("aria-pressed",
        String(b.dataset.v === v));
    }
    if (!keep) return;
    try {
      localStorage.setItem(LIB_VIEW, v);
    } catch (e) {}
  };
  for (const v of ["covers", "rows"]) {
    const label = t("lib." + v);
    const ico = v === "rows" ? ICONS.listview
      : ICONS.covers;
    const b = btn(icon(ico), () => set(v, true),
      { "aria-label": label, title: label });
    b.dataset.v = v;
    box.append(b);
  }
  set(libraryView(), false);
  return box;
}

// a tab's list slides in from the side of its tab
// (dir > 0: from the right). Only the rows on the
// screen move: a whole long list at once is too
// much for a phone, which then shows no slide.
function slideIn(pane, dir) {
  if (matchMedia("(prefers-reduced-motion: reduce)")
    .matches) return;
  const rows = pane.querySelectorAll(
    "h2, li, p.empty");
  for (const r of rows) {
    const box = r.getBoundingClientRect();
    if (box.bottom < 0) continue;
    if (box.top > innerHeight) break;
    r.animate([
      { transform: `translateX(${dir * 48}px)`,
        opacity: 0 },
      { transform: "none", opacity: 1 },
    ], { duration: 250, easing: "ease-out" });
  }
}

// /library: the Grabar books, by author, or the
// starred ones, or those being read (tabs);
// /library/<author> scrolls to that author
// a long book's parts open under its row, on the
// same page (the row's click; "the book's page" is
// a link in the list). The parts come from the
// book's page data once, at the first opening.
function openParts(li, b) {
  const row = li.querySelector(".row");
  const meta = row.querySelector(".meta");
  const chev = icon(ICONS.fold, "chev");
  meta.prepend(chev);
  row.setAttribute("aria-expanded", "false");
  let panel = null;
  row.addEventListener("click", async (e) => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey
      || e.shiftKey || e.button) return;
    // as covers: the link, to the book's page
    if (li.closest(".grid")) return;
    e.preventDefault();
    const on = row.getAttribute("aria-expanded")
      !== "true";
    row.setAttribute("aria-expanded", String(on));
    li.classList.toggle("open", on);
    if (panel) {
      panel.hidden = !on;
      return;
    }
    panel = h("li", { class: "parts", lang: LANG });
    li.after(panel);
    try {
      const dir = dirOf(b.first);
      const data = await api("volume?folder="
        + encodeURIComponent(dir));
      const list = h("ul", { class: "shelf" });
      for (const g of data.groups) {
        if (g.label) {
          list.append(h("li", { class: "group" },
            g.label));
        }
        for (const p of g.parts) {
          list.append(h("li", {}, partRow(p)));
        }
      }
      panel.replaceChildren(list,
        h("a", { class: "parts-page",
          href: folderHref(dir) }, t("lib.bookpage")));
    } catch (err) {
      panel.remove();
      panel = null;
      row.setAttribute("aria-expanded", "false");
      li.classList.remove("open");
    }
  });
}

// the kinds of books, by id, in LANG
function kindNamesOf(data) {
  const names = {};
  for (const k of data.kinds || []) {
    names[k.id] = k.name[LANG] || k.name.en;
  }
  return names;
}

// the kinds' short names in LANG, by id, for a cover
// where the name does not fit (SHORT in
// nxgir_authors.py); a kind without one is not here
function kindShortsOf(data) {
  const shorts = {};
  for (const k of data.kinds || []) {
    if (k.short && k.short[LANG]) {
      shorts[k.id] = k.short[LANG];
    }
  }
  return shorts;
}

// the books of /api/library in its order, each
// with what its cover names: the author and the
// kind (bookCover())
function libraryBooks(data, names) {
  names = names || kindNamesOf(data);
  const shorts = kindShortsOf(data);
  const out = [];
  for (const a of data.authors) {
    for (const b of a.books) {
      b.author = a.name;
      b.kindName = names[b.kind] || "";
      b.kindShort = shorts[b.kind] || "";
      out.push(b);
    }
  }
  return out;
}

// while the Library's data comes (libraryPage()):
// the page as it will be, grey books in place of
// the books, in the view chosen (covers or rows);
// only when the data is slow (LIB_WAIT ms), so a
// quick one shows no flash. Nothing in it is used
// but the view switch.
const LIB_WAIT = 120;

// a grey shape of a page waiting for its data
// (.sk in style.css)
function skBar(cls) {
  return h("span", { class: "sk " + cls });
}

function libraryWait() {
  const bar = skBar;
  const book = () => h("li", {},
    h("span", { class: "row" },
      h("span", { class: "cover sk" }),
      h("span", { class: "name" }, bar("sk-text")),
      h("span", { class: "meta" }, bar("sk-meta"))));
  const group = (k) => h("section",
    { class: "author" }, h("h2", {}, bar("sk-head")),
    h("ul", { class: "shelf covers" },
      Array.from({ length: k }, book)));
  const body = h("div", { class: "lib-panes",
    "aria-busy": "true",
    "aria-label": t("lib.loading") },
  h("div", {}, bar("sk-chip"), group(4),
    group(6)));
  const tab = libraryTab();
  const tabs = h("div", { class: "lib-tabs" },
    h("span", { class: "thumb",
      "aria-hidden": "true" }),
    LIB_TABS.map((k) => h("button",
      { type: "button",
        "aria-selected": String(k === tab) },
      h("span", { class: "label" },
        t({ all: "lib.all", starred: "lib.starred",
          reading: "lib.reading",
          bookmarks: "lib.marks" }[k])),
      // the other counts: none until known
      k === "all" ? h("span", { class: "count" },
        bar("sk-num")) : null)));
  tabs.dataset.tab = tab;
  const find = libraryFind([], () => {},
    () => {});
  find.querySelector("form").inert = true;
  tabs.inert = true;
  body.inert = true;
  showBare(find,
    h("p", { class: "crumbs" },
      h("a", { href: "/" }, t("home"))),
    h("div", { class: "library" },
      h("div", { class: "lib-head" },
        h("h1", {}, t("nav.library")),
        viewSwitch(body)),
      h("p", { class: "sub" }, t("lib.sub", "…"),
        h("a", { href: "/reference" },
          t("nav.reference") + " →")),
      tip(t("lib.tip") + " ", h("a",
        { href: "/search" }, t("lib.tipgo") + " →")),
      tabs, body));
}

async function libraryPage(who) {
  // taken from the account (onSynced()): the
  // stars, readings and bookmarks drawn again in
  // place; while the page is built, kept for after
  const taken = [];
  let update = null;
  onSynced((keys) => update ? update(keys)
    : taken.push(...keys));
  // slow: the page with grey books meanwhile
  const want = pageNow();
  const wait = setTimeout(() => {
    if (pageNow() === want) libraryWait();
  }, LIB_WAIT);
  let data, recent, marked;
  try {
    [data, recent, marked] = await Promise.all([
      api("library"),
      api("recent?n=0").catch(() => ({ items: [] })),
      api("bookmarks").catch(() => ({ items: [] })),
    ]);
  } finally {
    clearTimeout(wait);
  }
  document.title = t("nav.library") + " · " + NAME;
  let stars = data.stars || [];
  const kindNames = kindNamesOf(data);
  libraryBooks(data, kindNames);
  // first file -> the book and its author
  const books = new Map();
  for (const a of data.authors) {
    for (const b of a.books) {
      books.set(b.first,
        { b, by: byLine(b.with, a.name) });
    }
  }
  let buttons = [];
  // ☆ beside a book
  const starBtn = (b) => {
    const btn = h("button", { type: "button",
      class: "star" });
    btn.dataset.name = b.first;
    btn.addEventListener("click", async () => {
      try {
        stars = await toggleStar(b.first);
      } catch (e) {
        return;
      }
      drawStars();
    });
    buttons.push(btn);
    return btn;
  };
  const empty = (msg) => h("p", { class: "empty",
    lang: LANG }, msg);
  // what the find box finds: authors and books, in
  // the order shown (libraryFind())
  const finds = [];
  // the panes, one per tab; an author's section
  const group = (a) => {
    const id = a.folder.split("/").pop();
    const list = h("ul", { class: "shelf covers" });
    // co-authors of all its books go in the
    // heading, others under a book's name
    const page = a.page;
    const co = a.with || [];
    const shared = new Set(co.map((c) => c.id));
    const rows = a.books.map((b) => {
      const own = (b.with || []).filter(
        (c) => !shared.has(c.id));
      const li = bookItem(b, libraryRow(b,
        own.length ? byLine(own, a.name) : null),
      starBtn(b));
      if (b.parts > 1 && !page) openParts(li, b);
      li.dataset.kind = b.kind || "";
      li.dataset.tr = trKey(b);
      list.append(li);
      return { el: li, names: [b.name, b.title,
        ...own.map((c) => c.name)],
      ids: own.map((c) => c.id), book: b.id };
    });
    // an author whose books are grouped (the Bible)
    // has a page of its own (flat_author())
    const head = co.length
      ? watchNames(h("h2", { class: "co-names" },
        ...authorNames(co.concat([{ id,
          name: a.name }]))))
      : h("h2", {}, page
        ? h("a", { href: "/b/" + enc(a.folder) },
          a.name)
        : a.name, authorInfoBtn(id, a.name));
    finds.push({ el: head, names: [a.name,
      ...co.map((c) => c.name)],
    ids: [id, ...co.map((c) => c.id)] }, ...rows);
    return h("section", { class: "author",
      id: "author-" + id }, head, list);
  };
  // the first screen of books now, the others when
  // the page is idle (laterGroups()); all now when
  // a place in the list is to be shown (an author,
  // or where it was left: backToPlace())
  const all = who || restoreY
    || (history.state && history.state.y);
  const chips = libraryFilters(data, kindNames);
  const first = [];
  let k = 0;
  let next = 0;
  while (next < data.authors.length
    && (all || k < LIB_FIRST)) {
    k += data.authors[next].books.length;
    first.push(group(data.authors[next]));
    next += 1;
  }
  const panes = {
    all: h("div", {}, first.length
      ? [chips, ...first]
      : empty(t("lib.none"))),
    starred: h("div"),
    reading: h("div"),
    bookmarks: h("div"),
  };
  const count = (k) => h("span", { class: "count" },
    String(k));
  const setCount = (el, k) => {
    el.textContent = String(k);
    el.hidden = !k;
  };
  const readCount = count(0);
  const markCount = count(0);
  // being read: each opens where it was left
  const drawReading = (items) => {
    const reading = readingBooks(data, items);
    const readList = h("ul",
      { class: "shelf covers" });
    for (const r of reading) {
      const row = libraryRow(r.b, r.by);
      setRoute(row, "/read/" + enc(r.at));
      const meta = row.querySelector(".meta");
      const fill = h("span");
      fill.style.width = r.progress + "%";
      meta.lang = LANG;
      meta.replaceChildren(
        (r.part ? t("lib.part", r.part) : "")
          + r.progress + "%",
        h("span", { class: "progress", role: "img",
          "aria-label": r.progress + "%" }, fill));
      const x = h("button", { type: "button",
        class: "forget",
        "aria-label": t("forget.title"),
        title: t("forget.title") },
      icon(ICONS.close));
      x.addEventListener("click", async () => {
        if (!await askForget(r.b.name)) return;
        x.disabled = true;
        try {
          for (const n of r.names) await forget(n);
        } catch (e) {
          x.disabled = false;
          return;
        }
        route();
      });
      readList.append(
        bookItem(r.b, row, starBtn(r.b), x));
    }
    panes.reading.replaceChildren(reading.length
      ? readList : empty(t("lib.noread")));
    setCount(readCount, reading.length);
  };
  // the bookmarks, each opens at its line
  const drawMarks = (items) => {
    const markList = h("ul", { class: "shelf" });
    for (const x of items) {
      const row = h("a", { class: "row",
        href: "/read/" + enc(x.name) + "?line="
          + x.line },
      icon(ICONS.book, "ico"),
      h("span", { class: "name" }, x.title,
        h("span", { class: "by" },
          t("r.line", x.line) + (x.text
            ? " · " + x.text : ""))));
      const b = bookOfPart(data, x.name);
      markList.append(b ? bookItem(b, row)
        : h("li", {}, row));
    }
    panes.bookmarks.replaceChildren(items.length
      ? markList : empty(t("lib.nomarks")));
    setCount(markCount, items.length);
  };
  drawReading(recent.items);
  drawMarks(marked.items);
  // the tabs
  const n = data.authors.reduce(
    (k, a) => k + a.books.length, 0);
  const starCount = count(0);
  const labels = {
    all: [t("lib.all"), count(n)],
    starred: [t("lib.starred"), starCount],
    reading: [t("lib.reading"), readCount],
    bookmarks: [t("lib.marks"), markCount],
  };
  const tabs = h("div", { class: "lib-tabs",
    role: "tablist", "aria-label": t("nav.library") },
  h("span", { class: "thumb",
    "aria-hidden": "true" }));
  const tabBtn = {};
  for (const t of LIB_TABS) {
    const b = h("button", { type: "button",
      role: "tab", id: "tab-" + t,
      "aria-controls": "lib-" + t },
    h("span", { class: "label" }, labels[t][0]),
    labels[t][1]);
    b.addEventListener("click",
      () => pick(t, true, true));
    tabBtn[t] = b;
    tabs.append(b);
    Object.assign(panes[t], { id: "lib-" + t });
    panes[t].setAttribute("role", "tabpanel");
    panes[t].setAttribute("aria-labelledby",
      "tab-" + t);
  }
  const drawStars = () => {
    const list = h("ul", { class: "shelf covers" });
    for (const k of stars) {
      const x = books.get(k);
      if (!x) continue;
      list.append(bookItem(x.b,
        libraryRow(x.b, x.by), starBtn(x.b)));
    }
    const k = list.children.length;
    panes.starred.replaceChildren(k ? list
      : empty(t("lib.nostars")));
    setCount(starCount, k);
    buttons = buttons.filter((x) => x.isConnected);
    for (const x of buttons) {
      const on = stars.includes(x.dataset.name);
      x.textContent = on ? "★" : "☆";
      x.setAttribute("aria-pressed", String(on));
      x.title = on ? t("star.off") : t("star.on");
    }
  };
  const pick = (tab, keep, slide) => {
    const from = LIB_TABS.indexOf(tabs.dataset.tab);
    tabs.dataset.tab = tab;
    for (const t of LIB_TABS) {
      const on = t === tab;
      tabBtn[t].setAttribute("aria-selected",
        String(on));
      tabBtn[t].tabIndex = on ? 0 : -1;
      panes[t].hidden = !on;
    }
    if (slide) {
      // scrolled down the list before: the new
      // one from its start, just below the tabs
      const top = panes[tab].getBoundingClientRect()
        .top - tabs.offsetHeight;
      if (top < 0) scrollBy(0, top);
      const to = LIB_TABS.indexOf(tab);
      if (to !== from) slideIn(panes[tab], to - from);
    }
    if (!keep) return;
    if (tab !== LIB_TABS[from]) {
      tabEvent("library", tab);
    }
    try {
      localStorage.setItem(LIB_TAB, tab);
    } catch (e) {}
  };
  // ← and → move between the tabs
  tabs.addEventListener("keydown", (e) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!step) return;
    const i = LIB_TABS.indexOf(tabs.dataset.tab);
    const t = LIB_TABS[(i + step + LIB_TABS.length)
      % LIB_TABS.length];
    pick(t, true, true);
    tabBtn[t].focus();
  });
  // a swipe left or right on the page moves to the
  // next tab or the one before (not past the ends);
  // the new list slides in from that side
  // the names of authors and books: Armenian
  const body = h("div", { class: "lib-panes",
    lang: "hy" },
    panes.all, panes.starred, panes.reading,
    panes.bookmarks);
  let touch = null;
  // the whole page, so a short list is no smaller
  // a place to swipe
  const page = main;
  const onStart = (e) => {
    const p = e.touches[0];
    // one finger, away from the screen's edges
    // (the phone's own back gesture)
    touch = e.touches.length === 1
      && p.clientX > 24
      && p.clientX < innerWidth - 24
      ? { x: p.clientX, y: p.clientY,
        t: Date.now() } : null;
  };
  const onEnd = (e) => {
    // gone to another page
    if (!body.isConnected) {
      page.removeEventListener("touchstart",
        onStart);
      page.removeEventListener("touchend", onEnd);
      return;
    }
    if (!touch) return;
    const p = e.changedTouches[0];
    const dx = p.clientX - touch.x;
    const dy = p.clientY - touch.y;
    const quick = Date.now() - touch.t < 700;
    touch = null;
    if (!quick || Math.abs(dx) < 60
      || Math.abs(dx) < 2 * Math.abs(dy)) return;
    const i = LIB_TABS.indexOf(tabs.dataset.tab);
    const t = LIB_TABS[i + (dx < 0 ? 1 : -1)];
    if (!t) return;
    pick(t, true, true);
  };
  page.addEventListener("touchstart", onStart,
    { passive: true });
  page.addEventListener("touchend", onEnd,
    { passive: true });
  // a found one or an author just below the stuck
  // find box and tabs; a book with its author's
  // name above it, when both fit
  const toView = (el) => {
    const stuck = parseFloat(
      getComputedStyle(tabs).top) || 0;
    const room = innerHeight - stuck
      - tabs.offsetHeight;
    const head = el.closest(".author")
      ?.querySelector("h2");
    const box = el.getBoundingClientRect();
    if (head && box.bottom - head
      .getBoundingClientRect().top < room * 0.6) {
      el = head;
    }
    scrollTo(0, el.getBoundingClientRect().top
      + scrollY - stuck - tabs.offsetHeight - 12);
  };
  // the Library's own find box, in place of the
  // search of the books (withSearch())
  const find = libraryFind(finds, toView, () => {
    if (tabs.dataset.tab !== "all") {
      pick("all", false);
    }
  });
  showBare(find,
    h("p", { class: "crumbs" },
      h("a", { href: "/" }, t("home"))),
    h("div", { class: "library" },
      h("div", { class: "lib-head" },
        h("h1", {}, t("nav.library")),
        viewSwitch(body)),
      h("p", { class: "sub" }, t("lib.sub", n),
        h("a", { href: "/reference" },
          t("nav.reference") + " →")),
      tip(t("lib.tip") + " ", h("a",
        { href: "/search" }, t("lib.tipgo") + " →")),
      tabs, body));
  drawStars();
  // the lists at least a screen high: a short one
  // still lets the tabs stay where they are, at the
  // top of the screen, when switched to
  body.style.minHeight =
    `calc(100vh - ${tabs.offsetHeight}px)`;
  // an author's link opens all the books
  pick(who ? "all" : libraryTab(), false);
  const at = who
    && document.getElementById("author-" + who);
  // after setStick() has measured the find box
  // (withSearch(), the frame before)
  if (at) requestAnimationFrame(() => toView(at));
  laterGroups(data.authors.slice(next), group,
    panes.all, chips);
  update = async (keys) => {
    if (!body.isConnected) return;
    const has = (p) => keys.some(
      (k) => k.startsWith(p));
    if (keys.includes(STARS)) {
      stars = starsHere();
      drawStars();
    }
    if (has("nxgir-read:")) {
      const r = await api("recent?n=0")
        .catch(() => null);
      if (r && body.isConnected) {
        drawReading(r.items);
        drawStars();
      }
    }
    if (has("nxgir-marks:")) {
      const m = await api("bookmarks")
        .catch(() => null);
      if (m && body.isConnected) drawMarks(m.items);
    }
  };
  if (taken.length) update(taken);
}

// books of the Library built before the page is
// shown, about a screen of them in the grid
const LIB_FIRST = 24;

// the other authors of the Library (libraryPage()),
// a few at a time when the page is idle, in order,
// so the find box finds them as they come, after
// the covers waiting to be baked (bakeNext()); the
// filters chosen (libraryFilters()) show on them too
function laterGroups(rest, group, pane, chips) {
  const idle = window.requestIdleCallback
    || ((f) => setTimeout(() => f(null), 16));
  const more = () => idle(() => {
    if (!pane.isConnected) return;
    // the covers on the screen baked first
    if (coverQueue.length || coverPump) {
      more();
      return;
    }
    let k = 0;
    while (rest.length && k < LIB_FIRST) {
      const a = rest.shift();
      k += a.books.length;
      pane.append(group(a));
    }
    chips.refilter();
    if (rest.length) more();
  }, { timeout: 200 });
  if (rest.length) more();
}

// The Library's find box: authors and books whose
// name has the words (nameFits()), an author also
// by its English or Russian name; each found one in
// turn (Enter, ▼; Shift+Enter, ▲), scrolled into
// view by show. items: { el, names, ids, book? }
// in the order shown, ids the authors and
// co-authors whose other names count, book the
// id whose card's titles count (/api/authors
// "titles"); all() opens the tab of all books.
function libraryFind(items, show, all) {
  const input = h("input", { type: "search",
    name: "find",
    placeholder: t("lib.find") + "…",
    "aria-label": t("lib.find"),
    enterkeyhint: "search", autocomplete: "off",
    autocapitalize: "off", spellcheck: "false" });
  const count = h("span", { class: "lf-count",
    "aria-live": "polite" });
  const step = (ico, label, d) => {
    const b = btn(icon(ico), () => go(d), {
      class: "lf-step", "aria-label": label,
      title: label });
    b.hidden = true;
    return b;
  };
  const prev = step(ICONS.up, t("prev"), -1);
  const next = step(ICONS.down, t("next"), 1);
  // the count and the steps in one chip
  const chip = h("span", { class: "lf-chip" },
    count, prev, next);
  const clear = h("button", { type: "button",
    class: "sbox-x", "aria-label": t("clear"),
    title: t("clear") }, "✕");
  clear.hidden = true;
  chip.hidden = true;
  let names = {};
  let titles = {};
  authorsAbout().then((d) => {
    names = d.names || {};
    titles = d.titles || {};
    if (input.value.trim()) run();
  });
  let found = [];
  let at = 0;
  const mark = () => {
    found.forEach((x, i) => x.el.classList
      .toggle("lf-now", i === at));
    count.textContent = !found.length ? t("none")
      : found.length === 1 ? "1"
        : at + 1 + " / " + found.length;
    if (found.length) show(found[at].el);
  };
  const run = () => {
    for (const x of found) {
      x.el.classList.remove("lf-hit", "lf-now");
    }
    const q = input.value.trim();
    clear.hidden = !input.value;
    found = [];
    at = 0;
    if (q) {
      const fits = nameFits(q);
      const other = (id) => Object.entries(
        names[id] || {}).some(([l, n]) => l !== "hy"
        && fits(n));
      found = items.filter((x) => x.names.some(fits)
        || x.ids.some(other)
        || Object.values(titles[x.book] || {})
          .some(fits));
      all();
    }
    for (const x of found) x.el.classList.add("lf-hit");
    chip.hidden = !q;
    chip.classList.toggle("lf-none", !found.length);
    chip.classList.toggle("lf-one",
      found.length === 1);
    prev.hidden = next.hidden = found.length < 2;
    if (q) mark();
  };
  const go = (d) => {
    if (!found.length) return;
    at = (at + d + found.length) % found.length;
    mark();
  };
  input.addEventListener("input", run);
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && e.shiftKey) {
      e.preventDefault();
      go(-1);
    } else if (e.key === "Escape" && input.value) {
      input.value = "";
      run();
    }
  });
  clear.addEventListener("click", () => {
    input.value = "";
    run();
    input.focus();
  });
  const form = h("form", { class: "sbox lib-find",
    role: "search" },
  icon(ICONS.search), input, chip, clear);
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    go(1);
  });
  const wrap = h("div", { class: "search-wrap" }, form);
  stickBelow(wrap);
  return withHome(wrap);
}

// The site's mark on the left of a stuck search box
// (wrap, .search-wrap): home, as in the reader's
// tools, once the top bar with its own mark is
// scrolled away (.away); the Library and the search
// page
function withHome(wrap) {
  const home = h("a", { class: "box-home",
    href: "/", "aria-label": t("nav.home"),
    title: t("nav.home") },
  document.querySelector(".brand-mark")
    .cloneNode(true));
  wrap.classList.add("home-wrap");
  wrap.prepend(home);
  const seen = new IntersectionObserver(([e]) => {
    if (!wrap.isConnected && wrap.dataset.shown) {
      seen.disconnect();
      return;
    }
    wrap.dataset.shown = "1";
    wrap.classList.toggle("away", !e.isIntersecting);
  });
  seen.observe(topBar.parentNode);
  return wrap;
}
