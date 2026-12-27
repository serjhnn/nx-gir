# The map, the 3D map, 3D models

Moved from `CLAUDE.md`, word for word.
See also `notes/map.md`.

- `map/places.tsv`: the places of the map (the ancient
  Armenian names only, in the spelling of the books;
  en and ru are the same names transliterated, the
  modern name only in the note), read by
  `scripts/nxgir_map.py` (tested in
  `tests/test_map.py`). The map is the painted picture
  `web/img/map/base.webp` (Armenian Highland, 36.5-42.5
  N, 38-49.5 E, not to scale), so every place gives its
  own `x`, `y` (percent of the picture) on a painted
  tower or peak; lat and lon are the true place, and
  `project()` only gives a rough fallback. A post or a
  comic names its places on a `place:` line after the
  title (`blog/README.md`). The Map page (`/map`,
  `/map/<place>`, `mapPage()` in `js/map.js`; `/api/map`,
  `map_data()` in `nxgir_web.py`; on the site
  `data/map.json`): pins on the picture, zoom and
  drag, a small panel over the map (`map-pop`, beside
  its pin, docked at the bottom on a narrow map) with
  links to the stories, filters, and the list
  below it. A new place goes in `places.tsv` with its
  `x`, `y` (look at the picture); `MAP_UI` kinds in
  `js/map.js` must match `KINDS` (a test checks it). The
  pins' position is set with `el.style`, never a style
  attribute (the CSP forbids it). A post page links
  its places (`placeChips()`). For search engines
  `build-site.py` writes `map/<lang>/` and a page
  for each place that a post names,
  `map/<id>/<lang>/` (`map_pages()`; the kind
  names are `KIND_NAMES` in `nxgir_map.py`). The
  README picture `docs/web-map.jpg` is made by
  `scripts/render-web.py`. How it works, the pitfalls
  and the to-do list: `notes/map.md` (read it first)
- The 3D map (`/map3d`, `/map3d/<place>`,
  `map3dPage()` in `js/map.js`, `web/map3d.js`): the
  painted map on a relief (`web/img/map/height.png`,
  made by `scripts/render-heightmap.py` from
  `RIDGES` set by eye), the same pins and panel.
  three.js is `web/vendor/three/three.min.js` (r187,
  see its README), loaded with `import()` only on
  the 3D pages, never by the first screen. Links: the
  3D badge on the Map card of the home page
  (`bannerTile()`) and the Map page
- 3D reconstructions (`/3d/<id>`, `model3dPage()`
  and `modelList()` in `js/map.js`, the viewer
  `web/model3d.js`): monasteries and castles built in
  code from old photographs and plans, listed under
  the 3D map. A model's buildings may be made in
  Blender, by script (`blender/`, read
  `blender/README.md` first; `blender/web.sh <id>`
  writes `web/models/<id>/`, a `.gltf` with its `.bin`
  and textures, given as `gltf` by the module; never
  a `.glb` or Draco, the CSP forbids `blob:`); Glakavank
  is. Noravank is made in Blender too, from the user's
  own photographs and video, and is not on the site
  yet: read `notes/noravank.md` first (the finished
  files are in `blender/export/`). The viewer draws
  stone textures with
  relief in the browser (no image files) and soft
  shadows of corners (`vendor/three/fx.min.js`) once
  the view stands still; its kit has the shapes a
  model uses (`arcade()` with round or pointed
  arches, `win()`, `cornice()`, `slab()` carved
  reliefs, `tree()`). One module per model,
  `web/models/<id>.js` (`build(kit)`: metres, x east,
  z south), listed in `web/models/models.json`
  (names, text in hy, en, ru, the names of the parts,
  sources), with a card picture `<id>.webp` (a shot of
  the model, 640x400) and a place in
  `map/places.tsv`; tested in `tests/test_models.py`.
  Build only from a source (keep copies in
  `sources/<id>/`, noted in `sources/README.md`), say
  on the page what is estimated, and keep sacred
  words out of the names and texts
