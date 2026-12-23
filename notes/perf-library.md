# How fast the Library and the home page open

December 2026, with 111 books in the Library (59
authors, 328 book files). What was measured, how,
what was tried, what helped and what did not, for
the next time the site needs to be quicker (more
books, more covers). The covers themselves:
`notes/covers.md`.

## The result in one table

Covers on the screen drawn (ms), a phone (Pixel 7,
4G, CPU 4x slower), the real site nxgir.am, median
of 5 (details below):

| | morning | after 4 fixes | prebaked |
|---|---|---|---|
| Library, first visit | 2429 | 2066 | 1771 |
| Library, second visit | 1395 | 1188 | 972 |
| home, first visit | - | 4302 | 2855 |
| home, second visit | - | 2718 | 1679 |

The home page was not measured in the morning;
"after 4 fixes" is the build just before the
prebaked covers (`18ef2737`), measured again right
before them.

## How it was measured

### Tools

- **Playwright with Chromium** (in the cloud
  container: preinstalled, `require("playwright")`
  works anywhere; in CI: `.github/workflows/
  pages.yml`). Headless.
- **`scripts/measure-load.js`**: the harness of all
  the tables here. Opens a page in a fresh browser
  (first visit), then again in the same one 1.5 s
  later (second visit: HTTP cache, service worker,
  the cover cache), for each profile, the sites in
  turn run by run (so all see the same network),
  the median of 5 runs.
- **`scripts/serve-pages.js`**: a built copy served
  as GitHub Pages does (HTTPS, HTTP/2, gzip,
  `max-age=600`, `/x` -> `/x/`, `404.html`), so two
  builds can be compared on one machine before
  anything is published. Python's server is HTTP/1.1
  with no gzip: 6 connections at a time and bigger
  files, it changes the numbers.
- **The Chrome DevTools Protocol** (Playwright's
  `newCDPSession`): `Network.emulateNetworkConditions`
  and `Emulation.setCPUThrottlingRate` for the
  profiles; `Profiler.start/stop` (sampling every
  0.1 ms) for where the time goes, summed by
  function (self and inclusive).
- **Wrapping functions in the page** (an
  `addInitScript` that replaces `bakeCover`,
  `coverFrame`, `HTMLCanvasElement.prototype.
  toDataURL`... with timed versions): the cost of
  each step of drawing a cover.
- **`scripts/check-pages.py --site DIR`**: every
  kind of page opened, after each change (342
  pages, 0 problems each time).
- **Screenshots** (Playwright, an element's
  `screenshot()`) put side by side with Pillow, to
  compare covers by eye; `ImageChops.difference`
  for a number.
- `gh api .../actions/runs` and `.../jobs/<id>/logs`
  to follow the Pages deploy.

### Profiles

| profile | CPU | latency | download |
|---|---|---|---|
| desktop | 1x | 20 ms | 50 Mbit/s |
| phone (Pixel 7) | 4x slower | 150 ms | 9 Mbit/s |
| slow phone | 6x slower | 400 ms | 1.6 Mbit/s |

The latency is added to the real network's (on
nxgir.am) or to none (a local copy). None of them
is a real phone: they compare one version with
another.

### Columns

- **fcp**: first contentful paint (the header).
- **list**: the first `.cover` in the page (the
  list of books drawn by `libraryPage()`).
- **screen**: every cover on the screen baked
  (`.baked`).
- **near**: also those up to 1000 px below the
  screen (the look-ahead of `watchCover()`).
- **block**: the long tasks summed (time the page
  does not answer a finger).

### Commands

    # two builds side by side
    python3 scripts/build-site.py --covers /tmp/new
    node scripts/serve-pages.js /tmp/old 8443 &
    node scripts/serve-pages.js /tmp/new 8444 &
    L=https://localhost
    export SITES=old=$L:8443,new=$L:8444
    node scripts/measure-load.js
    PAGE=/hy/ node scripts/measure-load.js
    unset SITES
    # the real site
    node scripts/measure-load.js
    PAGE=/hy/ node scripts/measure-load.js

The old build: `git worktree add /tmp/wt <commit>`
and build there. A build takes about 2 minutes and
345 MB.

## 0. Where it stood (morning, build 18ef255a)

The Library is drawn by JS: 16 scripts, then
`library.json`, `titles.json`, `authors.json`,
then 111 books, then each cover baked on a canvas.
27 requests, 284 KB; the server answers in
50-250 ms.

First look, one run, the real site:

| | fcp | list | screen | near | block |
|---|---|---|---|---|---|
| desktop, first | 676 | 924 | 1058 | 1158 | 115 |
| desktop, again | 116 | 161 | 278 | 362 | 0 |
| phone, first | 780 | 1461 | 2102 | 2745 | 1113 |
| phone, again | 304 | 717 | 1346 | 1967 | 965 |

With everything cached the network was done at
0.5 s and the covers came at 1.35 s: the time was
the phone's CPU, not the network.

The profile (phone, second visit, 2.5 s sampled):
the browser's own work (style, layout, paint)
1150 ms, `bakeCover` 548 ms self, `libraryPage`
156 ms, `coverFrame` 77 ms, `libraryRow` 79 ms
inclusive.

Then, 5 runs (after the 4 fixes were made, before
they were published), the real site, build
18ef255a:

| | fcp | list | screen | near | block |
|---|---|---|---|---|---|
| desktop, first | 196 | 380 | 521 | 605 | 147 |
| desktop, again | 152 | 216 | 343 | 427 | 112 |
| phone, first | 776 | 1587 | 2429 | 3028 | 1314 |
| phone, again | 380 | 709 | 1395 | 1980 | 1052 |
| slow, first | 1716 | 3527 | 4574 | 5533 | 2000 |
| slow, again | 520 | 1147 | 2163 | 3068 | 1816 |

## 1. Four fixes (commit 9fc79f25)

1. **Baked covers kept between visits**: the JPEG
   of each cover drawn in the page put in the
   Cache Storage `nxgir-covers-<build>`
   (`keptCover()`, `keepCover()`); before, kept in
   memory only, so every visit drew all again.
2. **The first screen of books first**: 24 books
   (`LIB_FIRST`) built at once, the rest a few
   authors at a time when idle (`laterGroups()`),
   all at once when a place in the list must be
   shown (an author's link, back to where it was).
3. **The data asked for with the page**: `<link
   rel="preload" as="fetch" crossorigin>` for the
   three files (`LIBRARY_DATA`, `preloads()` in
   `build-site.py`), at the very address `json()`
   asks for (`?b=<build>`), or it is fetched twice.
4. **Fewer scripts at start**: `blog.js`,
   `stats.js` loaded when their pages open
   (`need()`); what they shared moved to `news.js`
   and `reader.js`. `reader.js` and `part.js` could
   not: `covers.js` uses `svgLayers()` and
   `bakePaper()`, `library.js` uses `progress()`
   and `styled()`; splitting them is a bigger job.

**Fix 2 did not help at first**: the rest of the
list was built while the covers on the screen
were being baked, both in idle time, and the first
visit's covers came no sooner (phone, screen: 2216
-> 2152). Building the rest only after the queue
of covers is empty (`coverQueue`, `coverPump`) made
it work (2224 -> 1833).

Two local builds side by side (5 runs):

| | list | screen | near | block |
|---|---|---|---|---|
| phone, first, before | 1383 | 2224 | 2968 | 1369 |
| phone, first, after | 1174 | 1833 | 2447 | 961 |
| phone, again, before | 718 | 1449 | 2144 | 1146 |
| phone, again, after | 671 | 1106 | 1426 | 551 |
| slow, first, before | 3464 | 4709 | 5710 | 2244 |
| slow, first, after | 2963 | 3937 | 5057 | 2041 |
| slow, again, before | 1191 | 2299 | 3362 | 2076 |
| slow, again, after | 1034 | 1611 | 2041 | 960 |
| desktop, first, before | 284 | 425 | 542 | 126 |
| desktop, first, after | 251 | 388 | 505 | 51 |

The real site after it (build 18ef2737), against
the morning's table above:

| | list | screen | near | block |
|---|---|---|---|---|
| desktop, first | 318 | 436 | 552 | 57 |
| desktop, again | 146 | 256 | 357 | 0 |
| phone, first | 1218 | 1900 | 2737 | 1007 |
| phone, again | 613 | 1183 | 1817 | 839 |
| slow, first | 2957 | 3724 | 4880 | 1930 |
| slow, again | 872 | 1369 | 1874 | 830 |

A first visit downloads about 38 KB more (the data
asked for at once, before it is needed).

## 2. Where a cover's time goes

One cover drawn in the page (`bakeCover()`):

| where | covers | each | all |
|---|---|---|---|
| Library, phone | 12 | 60 ms | 726 ms |
| Library, desktop | 12 | 6 ms | 69 ms |
| home, phone | 37 | 41 ms | 1527 ms |

(time from the start to the end of each, waits
included). By step, the 37 covers of the home
page, phone:

| step | ms |
|---|---|
| the JPEG (`toDataURL`) | 732 |
| the tiles (717 `drawImage`) | 292 |
| the frame (`coverFrame`) | 263 |
| the SVG textures as pictures (`coverTile`, once each) | 103 |
| light, wear, styles | 40 |
| all, with waits | 1748 |

Covers were not shared between pages: the key of a
baked cover is its exact size, and the home page
(109x163 and 66x99 on a phone; 112x168 and 77x115
on a desktop) and the Library (114x171; 120x180)
never match: going from the home page to the
Library baked 12 covers again, 10 of them already
baked on the home page.

## 3. Ways tried for the covers

Three builds side by side (5 runs), covers on the
screen (ms):

| | now | faster drawing | prebaked |
|---|---|---|---|
| Library, phone, first | 1602 | 1572 | 1306 |
| Library, slow, first | 3711 | 3708 | 3341 |
| Library, phone, again | 974 | 894 | 771 |
| home, phone, first | 3030 | 4357 | 2089 |
| home, slow, first | 7404 | 7598 | 4398 |
| home, phone, again | 2239 | 2888 | 1305 |

- **Faster drawing in the page** (did not work):
  the canvas put in the cover as it is (no JPEG;
  `toBlob` off the main thread for the cache) and
  one `createPattern` fill per texture in place of
  hundreds of `drawImage`. Looked the same (mean
  difference 1 of 255), but no quicker on the
  Library and slower on the home page: 37 live
  canvases cost more to show than 37 pictures.
- **Sharing pictures between books** (not done):
  the parts every book shares, about 10 texture
  tiles, cost only the 103 ms above; what is slow
  is putting each book's together (its offsets,
  color, light, frame, wear), different for each.
  The same picture for books of a kind and age
  would make them look alike ("no two look alike",
  `notes/covers.md`).
- **Prebaked by the build** (done, below): the
  browser fetches and decodes pictures off the
  page's work, all at once; the page only sets
  them. A first prototype asked for them one after
  another (the bake queue awaits each): slower; all
  must be asked for at once.

### Quality

Every cover at 228x342 (2x), the mean of 111:

| encoding | KB |
|---|---|
| JPEG 0.9 (what the page made) | 17.6 |
| WebP 0.8 | 8.1 |
| WebP 0.6 | 5.0 |
| WebP 0.45 | 3.9 |
| WebP 0.3 | 2.9 |
| **WebP 0.2 (chosen)** | **2.4** |
| WebP 0.1 | 1.8 |

Down to 0.3 the same as drawn at its size; at 0.2
the grain a little softer, still old leather; at
0.1 the grain gone, plastic. The words are text
over the picture, sharp at any quality.

## 4. Prebaked covers (commits dee447cd, 0845693d)

`build-site.py --covers` (`scripts/bake-covers.py`
and `.js`): the site's own `drawCover()` in
Chromium, each book at 120x180 x2, light and dark,
WebP 0.2: `covers/<theme>/<id>.webp`, 222 files,
511 KB, a few seconds of the build. The page asks
for a cover's file as it comes near the screen and
draws it only if there is none. The small covers of
the Library's rows (plainer: no scratches, no worn
gold) are still drawn.

The first deploy failed: `ubuntu-latest` was Ubuntu
26.04, where Playwright 1.55 cannot install
Chromium; the build runs on `ubuntu-24.04` now.
Nothing was published by the failed run.

The real site, before (build 18ef2737) and after
(18ef2c32), measured one right after the other:

| Library | screen | near | block |
|---|---|---|---|
| phone, first | 2066 -> 1771 | 2813 -> 2097 | 1262 -> 744 |
| phone, again | 1188 -> 972 | 1489 -> 1105 | 696 -> 569 |
| slow, first | 4117 -> 3675 | 5402 -> 3972 | 2285 -> 1333 |
| slow, again | 1752 -> 1574 | 2185 -> 1858 | 1148 -> 1050 |
| desktop, first | 436 -> 519 | 566 -> 662 | 55 -> 50 |
| desktop, again | 291 -> 322 | 408 -> 365 | 55 -> 0 |

| home page | screen | near | block |
|---|---|---|---|
| phone, first | 4302 -> 2855 | 5168 -> 2855 | 1832 -> 898 |
| phone, again | 2718 -> 1679 | 2736 -> 1839 | 870 -> 911 |
| slow, first | 8734 -> 6118 | 8882 -> 6463 | 3670 -> 1621 |
| slow, again | 3582 -> 2899 | 3977 -> 2899 | 1392 -> 1401 |
| desktop, first | 1079 -> 982 | 1115 -> 982 | 141 -> 120 |
| desktop, again | 871 -> 502 | 947 -> 566 | 131 -> 120 |

fcp and list did not change (only the covers come
sooner). On a desktop the Library's first visit is
about 80 ms slower: drawing 12 covers there is
cheap (6 ms each) and the files are a round trip.

## What worked, what did not

| tried | result |
|---|---|
| keep baked covers between visits | worked: second visits |
| first screen of books first, rest after the covers | worked; not while covers bake |
| preload the Library's data | worked: first visits, +38 KB |
| blog.js, stats.js when needed | small; reader.js, part.js too tangled |
| prebaked covers, WebP 0.2 | worked best, most on the home page |
| canvas shown as it is, pattern fills | no gain; worse on the home page |
| shared pictures for many books | not done: covers would look alike |
| prebaked asked for one by one | slower: ask for all at once |
| Playwright on ubuntu-latest (26.04) | failed: use ubuntu-24.04 |

## Pitfalls in measuring

- **One run is noise**: the same build differed by
  10-15% between runs; on the real network one run
  can be twice as slow. Medians of 5, sites in
  turn.
- **First and second visits differ in kind**: the
  first is the network and drawing, the second the
  CPU only (everything cached). Measure both.
- **Compare like with like**: local copies against
  each other, the real site against itself, close
  in time; a local copy and the real site are not
  comparable (the real network adds latency).
- **Old and new on the same machine at once slow
  each other**: run nothing heavy (tests, builds)
  during a measurement.
- **"near" waits only for covers within 1000 px**:
  those further are baked only when scrolled to.
- **Matching a canvas to its cover by a slice of
  its JPEG** matched every cover to the first (all
  JPEGs start with the same header): match the
  whole data URL.
- `transferSize` of images loaded by `new Image()`
  was not reliable under throttling: count bytes
  from the files.

## When the Library grows

What scales with the number of books, and what to
look at again:

- **Covers**: 2 files of about 2.3 KB per book; the
  bake took about 3 s for 222 locally; the page
  downloads only those near the screen. The
  offline copy grows by the same.
- **The Library's list**: `LIB_FIRST` books at once,
  the rest when idle; the find box searches what is
  built so far. With many more books, build the
  rest only near the screen too.
- **The data**: `library.json` (6 KB gzipped now),
  `titles.json` (36 KB, every part's title) and
  `authors.json` are fetched whole by every visit
  of the Library; they grow with each book. Split
  or trim `titles.json` first.
- **Scripts**: `i18n.js` (99 KB) and `news.js`
  (64 KB) are the largest loaded at start; splitting
  `reader.js`/`part.js` so they load only in the
  reader would save more.

Ideas not tried yet:

- preload the first screen's covers in the
  Library's HTML (`<link rel=preload as=image>`):
  known at build time;
- bake the plainer covers of the rows too (one more
  set, about 1 KB each), so no cover is drawn;
- on a fast desktop, draw instead of fetching
  (the one case that got slower);
- bake at the home page's sizes if the scaled
  covers ever look wrong (checked: they look
  right).
