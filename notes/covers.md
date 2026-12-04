# The book covers: what they cost, what helped

The Library shows each book as a leather cover
(`bookCover()` in `js/library.js`, `.cover` in
`web/style.css`): the color of its kind, a shade, a
grain, patches, wear by its century, a gold frame,
the kind, the name and the author. In December
2026 they grew from a plain colored card to a
"natural" old binding, and the Library became slow
to draw: this note says why, what was done, and the
numbers.

    node scripts/measure-covers.js
    STEPS=1 node scripts/measure-covers.js

(with `nxgir web` running, `BASE=` for its port)

## Measuring

A phone screen (Playwright's Pixel 7), Chromium
headless, the Library as covers and as rows, light
and dark. A trace sums the time of the browser's
work (style, layout, paint, raster): "open" up to
the first screen, "scroll" for going down 8 jumps of
1300 px. The median of 3 runs.

Two ways down: jumps (`scrollTo`, a screenshot after
each) give no time between, so a cover baked as it
comes near the screen (below) is drawn before it is
baked; `FLICK=1` scrolls in steps of 100 px a frame,
as a quick finger does, which leaves that time.
Neither is a phone: the numbers compare one version
with another, nothing more.

## Where the time went (jumps, covers, light)

| version | open | scroll |
|---|---|---|
| plain covers (b5f8604) | 255 | 947 |
| natural covers (95184ab) | 743 | 4358 |

Turning off one thing at a time (scroll, ms):

| turned off | scroll |
|---|---|
| nothing | 4365 |
| the textures (grain, patches, wear tiles) | 2202 |
| the filters (frame and name pressed in) | 3995 |
| the masks (worn gold) | 4133 |
| the wear layer (`::after`) | 4224 |

The textures are the cost, as with the papers
(`notes/paper-texture.md`): several semi-transparent
layers of SVG noise, drawn again for every cover
that comes into view. Then the masks and the wear
layer, each a few hundred ms more once the textures
were gone.

## What was done

1. **Drawn only near the screen.** A cover is
   `content-visibility: auto`; its size comes from
   its width and `aspect-ratio`, not from what is in
   it, so nothing moves when it is drawn. Its art is
   in a layer inside it (`.cv-art`). Alone this
   helped the opening a little, not the scrolling:
   what comes into view must be drawn all the same.
2. **Baked into one picture** (`bakeCover()`), as
   `bakePaper()` does for the papers. When a cover
   comes within 1000 px of the screen, its color,
   texture tiles (each from its own place), light
   (`coverLight()`), gold frame with its worn gold
   (`coverFrame()`, from the frame's computed style,
   so the numbers are not written twice) and wear
   (`coverWear()`) are drawn into a canvas, once, and
   set as one opaque JPEG (`--baked`); `.baked` hides
   the layers it replaces. Only the creases (a cheap
   SVG of lines), the name and the letters stay as
   they are. A JPEG, not a WebP: the picture is
   opaque, and it is made in half the time (8 ms
   against 15 on a desktop CPU). Kept for the page's
   life (`coverBaked`, by id, color and size); baked
   again for another theme or view. The bakes wait
   for idle time (at most 100 ms), as many as fit.
   Until a cover is baked, or if baking fails, the
   layers are drawn as before.
3. **Cheaper as they are:** the frame's pressed look
   is a box shadow, not a filter; on a dark page the
   covers are dimmed by a layer (`--dim`), not a
   filter; in the list, the small covers have no
   wear, worn gold or creases.

## Result

Jumps (ms; covers, light / dark):

| version | open | scroll |
|---|---|---|
| plain covers (b5f8604) | 255 / 232 | 947 / 878 |
| natural covers (95184ab) | 743 / 873 | 4358 / 5051 |
| drawn only near the screen | 592 / 569 | 4218 / 4854 |
| baked at once | 278 / 265 | 1226 / 1251 |
| baked when idle, waiting as color | 259 / 258 | 1337 / 1291 |

All covers baked first, then the jumps: 960 ms,
against 943 for the plain covers: once baked, the
natural covers cost what the plain ones did.

Jumps leave no time to bake ahead. `STEPS=1` goes
down in 40 steps of 260 px, each drawn, closer to a
finger (ms, light / dark):

| version | open | scroll |
|---|---|---|
| plain covers (b5f8604) | 242 / 242 | 3073 / 3035 |
| natural covers (95184ab) | 910 / 906 | 11270 / 12329 |
| baked (now) | 291 / 249 | 4052 / 3914 |

About a third of what the natural covers cost, a
third more than the plain ones. Headless, a scroll
by the mouse wheel without screenshots drew almost
no frames (the plain covers "cost" 226 ms), so it
showed the baking and hid the drawing: not used.

Baking costs the page itself about 8 ms a cover
(JPEG; 15 as a WebP) on a desktop CPU, more on a
phone; it waits for idle time (at most 100 ms). A
cover waiting to be baked is only its color
(`.wait`): drawing it first with all its layers and
then again baked cost more than not baking.

Not measured on a phone yet.

## Pitfalls

- With `content-visibility: auto` the size must not
  come from the content: the cover's comes from its
  width and `aspect-ratio`.
- `getComputedStyle(el, "::before")` gives the
  frame as drawn (its place, borders, outline,
  colors as `rgb()`, opacity, mask): read it before
  `.baked` hides it.
- Test only one measurement at a time: two
  browsers at once slow each other.
- `color-mix()` and the custom properties are text
  in `getPropertyValue()`; the resolved colors are
  in `backgroundColor`, `borderTopColor`.
