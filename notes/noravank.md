# Noravank in Blender: what was done, and how to go on

A model of the Noravank monastery (Vayots Dzor): the
two-storey church of 1339 with the belfry (Burtelashen,
Surb Astvatsatsin), the older cruciform church, the court
wall, ruins and the land round them. Made in Blender by
script from the user's own drone photographs and flight
video, a hand drawing and a ground photograph. Not on the
site yet (no `/3d/noravank` page, no entry in
`web/models/models.json`).

Code: `blender/noravank.py` (the model), `noravank_fit.py`
(poses, terrain, straightened and unrolled photographs),
`noravank_sfm.py` (the photogrammetry steps). Data kept in
git: `noravank_terrain.npz`, `noravank_align.json`,
`noravank_cam_p06.json`, `sources/noravank/*.jpg`.
`blender/README.md` lists the files; this note tells the
story, the numbers and the traps.

**The model is an approximation.** Scale is not measured
(see "Scale"), and every size is good to about 15%. Say so
on any page that shows it.

## 1. What we had (none of it is in git)

| Name | What it is |
|------|------------|
| 20 photographs | the user's drone shots, 5312 x 4648, very wide lens (strong distortion); named `259.jpg` ... `278.jpg`; here `p00` ... `p19` in that order |
| `GX010081_stabilized_001_1_1.mp4` | a 20.7 s flight round both churches, 1062 x 928, 30 fps (621 frames), stabilised |
| the drawing | a hand-drawn elevation of the east end with a floor plan in the corner ("Norawank, drawing", seen on Pinterest) |
| the ground photo | the east end from the ground (Instagram, `hayastanov`, 22 January 2025) |

The terms of the drawing and the ground photo are not
known, so neither is kept in the repository; the numbers
read off them are in `sources/README.md`. The photographs
and the video belong to the user: keep them out of git (too
big) and ask them for the files again. Without the
photographs `noravank.py` still builds the geometry; it
needs `sources/noravank/*.jpg` only for textures.

## 2. Steps, in the order they were done

1. **A first model from the 20 photographs.** COLMAP
   registered 19 of 20 (3.9k sparse points, no GPU for a
   dense mesh), so only a rough footprint and heights
   could be read. Boxes, gable roofs, cones and a terrain
   made by script (`noravank.py`). Sizes were guessed.
2. **Details by eye** from the photographs: arched
   openings, a carved gable, the belfry's arcade, ribbed
   cones, standing-seam roofs, stone courses (a brick
   shader projected on three axes, mixed by the normal,
   because a brick node is flat), the stair, the court.
3. **The flight video.** Frames at 6 a second (124),
   sequential matching, one OPENCV camera: all 124 frames
   registered, 69k points, 0.55 px (`noravank_sfm.py
   frames`, `video`). The ground plane found by RANSAC on
   the cloud near the camera path (`noravank_align.json`);
   the frame is x east-ish, y, z up, in model metres.
4. **Overlays decide.** `noravank.py --cams=cams.json`
   renders the model through the cameras of chosen frames,
   and the outline is drawn on the real frame. Almost
   every correction below came from looking at these
   overlays. (`noravank_fit.py MODEL --cams=f0090,...`
   writes `cams.json`.)
5. **Positions from triangulation.** Picking one point (a
   cross's ball, a drum's eave) in three or four frames
   and intersecting the rays (miss distance 0.1 to
   0.35 m) found that the belfry church had been 3.4 m off
   and the older church 10 m off. Final places, in the
   video's frame: belfry church centre (0.2, -0.14),
   turned -59 degrees; older church drum axis (-7.4,
   -26.1), turned -65, 1.2 x longer and 0.64 x lower than
   first drawn (`--bx --by --brot`, `--kx --ky --krot
   --ksxy --ksz`).
6. **The land** from the cloud: a 1 m height field with
   colours (80th percentile of the points in a cell, a
   median filter 7 and a blur 1.5, flat in the court),
   `noravank_fit.py MODEL` writes `noravank_terrain.npz`.
7. **Photographs into the video model** (`noravank_sfm.py
   photos`, then `locate`). All 20 registered (144 images,
   82k points, 0.73 px), but their poses near the church
   drifted by metres, so each photo's pose is solved alone
   against the fixed video model through the 2D-3D matches
   of the video frames (`locate`, 800 to 5000 inliers each).
   The photos' frame still sat (2.13, 1.62, 1.0) m from the
   video's church; this shift was found by making the
   photographs agree with each other on the walls and is
   applied with `noravank_fit.py --loc=... --shift=...`.
8. **The west facade as a texture.** `p08` straightened by
   projection onto a vertical plane through the foot of the
   wall; the shear that left was removed using the
   facade's axis of symmetry: `sources/noravank/facade-
   west.jpg` (140 px per metre, axis at column 500, ground
   at row 1470). It covers the lower wall and the gable
   (`photo_face()`); this also gave the real proportions:
   a lower wall 6.0 m wide to a ledge at 3.0 m, an upper
   wall 4.5 m wide set back, eaves 5.7 m, apex 8.5 m.
9. **The belfry cone as a texture.** Eight photographs
   unrolled round the axis (`noravank_fit.py --unroll`),
   the belfry's axis and height found by minimising the
   variance between photographs (shift (-2.75, -1.06,
   -0.18) in the photographs' own frame); the 40 degrees
   no photograph sees are filled from the neighbours.
   `sources/noravank/belfry.jpg`, used only on the cone.
10. **Tried and dropped: baking the long walls.** Painting
    the south and north walls from the best photograph per
    pixel (`--bake`, with a check of what the church itself
    hides) put ground and cars on the walls: the photo poses
    were a few tenths of a metre off. The images are not
    kept; the tool and `MAIN_FACES` stay but are inactive
    (`baked()` is false without the images).
11. **The measured drawing** settled the plan: 1.5 : 1,
    about 9.2 x 6 m, east and west arms equal (2.25 m
    each), north and south arms a third of that (0.75 m),
    eaves 6.0 m, ridge 8.45 m, the arm roofs as high as
    the main ridge, the arcade from 9.1 m, 2 m high, the
    cornice at 11.3 m, the cone 4 m, two steep flights
    meeting at a landing about 0.8 m wide, small doors.
12. **The ground photo** (homography onto the east wall
    from its four corners) gave the cross in the gable
    (5.5 to 6.8 m), the stepped carved frame round the
    upper door, the arched frame, the doors' sizes, the
    blind arches, three small figures in each arch, the
    stele on a block and a carved panel; a carved
    lattice is laid on the frames as a bump (`carved`).
13. **The arm gables** from the drone photo `p06` of the
    north one: one rectangular window in the middle in a
    stepped frame, a cross inside a round blind arch, two
    tall blind arches each side, pilasters, slab roofs on
    the four rounded bays, a tiny slit. The south gable is
    built the same (not checked, see 5).
14. **Aligning one photo to one wall.** `p06`'s pose was
    20 to 60 px off on the north gable, so its camera was
    solved again from five known points of the gable
    (PnP started from the old pose: error 2 to 11 px;
    `noravank_cam_p06.json`). The photo straightened onto
    the north wall is `sources/noravank/ref-N-p06.jpg`
    (`noravank_fit.py --rectify=N`); `noravank.py
    --refs=DIR` puts the camera with the photo as its
    background, and the straightened image on a plane at
    the north wall, into the `.blend`. The ortho views
    `ortho_N`, `ortho_S` are for comparing with it.
15. **The cross and its mouldings** copied from that
    straightened image; a turntable video (`--turn=72`).

## 3. Scale

About **7.5 m per model unit, 15%**, never measured. It
agrees with the footprint, the roof heights and six
standing people (taking 1.7 m: median 7.4, spread 6.2 to
10.2). The two parked cars disagreed (9 and 13), so they
were not used. Web searches found no published height or
plan dimensions of either church. One real length (a door,
a step, a stone course) would fix it: change `SCALE` in
`noravank_fit.py` and redo steps 3 to 9 with it.

## 4. Rebuilding everything

Blender 4.2 LTS headless (from
<https://download.blender.org/release/Blender4.2/>), and for
the photogrammetry `pip install pycolmap opencv-python-
headless scipy`, plus `ffmpeg`.

    W=/tmp/noravank   # any work folder, not in git
    python3 blender/noravank_sfm.py frames VIDEO.mp4 $W
    python3 blender/noravank_sfm.py video $W
    python3 blender/noravank_sfm.py photos PHOTO_DIR $W
    python3 blender/noravank_sfm.py locate $W
    python3 blender/noravank_fit.py $W/video/0     # terrain
    python3 blender/noravank_fit.py $W/video/0 \
        --cams=f0090,f0112 --out=$W
    python3 blender/noravank_fit.py x --loc=$W/loc.json \
        --shift=2.13,1.62,1.0 --out=$W/ph
    blender -b --factory-startup -P blender/noravank.py \
        -- --glb --size=900 --views=aerial,west,east

Checked on 22 December 2026, in a new container, from the
user's files: `frames` gave 124 frames; `video` 124 of 124
registered, 68,965 points (first run 68,798); `photos` 144
images, 81,556 points (82,326); `locate` placed all 20
photographs, 96 to 4964 inliers each. COLMAP is random, so
counts and poses differ a little between runs: the cameras
of frames f0090 and f0112 came out within about 1 m of the
first run, in the same frame, so `noravank_align.json`
still fits. The places, shifts and the belfry's axis in the
code were tuned on the first run; after a rebuild lay the
model over a few frames (step 4) and nudge them if the
outline is off by more than a few percent.

The finished files are kept in git, in `blender/export/`
(`noravank.blend` with the reference camera and wall,
`noravank.glb`, two renders; its README says how they were
made). `blender/out/` below is only the working folder.

`noravank.py` writes `blender/out/` (ignored by git):
`noravank.blend`, `noravank.glb` (Draco, a look only; the
page needs glTF, see `blender/web.sh`) and a PNG per view.
Views: `aerial west gorge top facade south north east
belfry older stair east_el west_el eastdoor southgable
northgable crossN ortho_N ortho_S`. Other flags: `--size`,
`--views=a,b`, `--no-render`, `--full` (with `--cams`: the
terrain too), `--cams=cams.json --frames=f0100,p06`,
`--only=t_,t_roof --tag=c` (draw only objects whose name
starts so; the outline on a photo), `--refs=DIR`, `--turn=N
--samples=20 --r=27 --h=9.5`, `--score=pts.npy` (fit a
church to cloud points). A full render takes about a
minute a view on 4 cores; a 72-frame turntable about 15
minutes.

To check a change: render with `--cams`, draw the outline
on the frame (see step 4), look at it. Do not trust a
number alone.

## 5. What is uncertain or missing

- **South gable**: built as a copy of the north one; no
  photo with a good pose checked it (`p09`, `p18` see it in
  shadow at a steep angle). The user said the window of
  the north wall is one and in the middle.
- **The west end**: only the straightened photograph as a
  texture, no relief; the drawing and the ground photo
  show the east end only.
- **The older church**: placed and sized from triangulated
  points, but its details are the generic ones of the first
  model (windows, hall roof, door).
- **Roof pitch** was measured on the west gable (about
  47 degrees); the arm roofs follow the drawing, not a
  measurement.
- **Carvings** are simplified: lattice as a bump, figures
  as two flat shapes, scrolls on the cross as stacked
  discs, the belfry cornice crests missing, capitals
  generic.
- **The ruins, small houses, east wall and gate** are
  still where the first guesses put them; the overlays
  show them off. A hut up the slope was not fitted (two
  rays missed by 1 m).
- **Terrain** is coarse and has no overhangs; the red
  cliff is paler than the real one.
- **Not for the web yet.** Needs: glTF export
  (`blender/web.sh`, no `.glb`, no Draco: the CSP forbids
  `blob:`), small textures (the photographs are 100 to
  220 KB each), a module `web/models/noravank.js` or a
  `gltf` entry, `web/models/models.json` with texts in hy,
  en, ru and no sacred words, a card picture 640 x 400, a
  place in `map/places.tsv`, a test in `tests/test_models.py`,
  a Timeline line, a limits record.

## 6. Traps (each cost time)

- The poses of the combined reconstruction drift by metres
  near the church; use the video poses, or `locate`.
- A planar PnP (IPPE) from five coplanar points flips to a
  mirror solution (a camera 1.7 m off the ground). Start
  the iterative solver from the old pose.
- A homography is only true for points on its plane: the
  south gable's window came out 1.5 m off the middle
  because some reference points were not on the gable.
- A rotation search over the church's turn has two near
  equal answers 180 degrees apart; pick the one where the
  carved facade faces the right way in the frames.
- Blender's Workbench needs EGL, missing in this container:
  use Cycles at 6 samples for outlines.
- Two coplanar faces flicker (black patches, a dark square
  at a cross): give each a different depth.
- The triangular ends of gables are masonry, not roof
  material (`gable()` gives them stone).
- A door's dark opening must stand in front of the arch
  behind it, or it vanishes inside the frame (`door()`).
- `ruff format` splits calls over many lines, so a later
  `str.replace` of a one-line call silently does nothing.
  Check that an edit applied.
- The photographs' cameras are only good to a few tenths
  of a metre: do not paint walls from several of them.

## 7. Where the numbers are

`noravank.py`: `two_storey()` (levels at the top of it),
`arm_gable()`, `rotunda()` (belfry stack), `cruciform()`
(older church), `terrain()`, `build()` (places), `VIEWS`.
`noravank_fit.py`: `SCALE, YAW, A0` (video frame to model),
`CHURCH`, `WALLS`, `BELFRY`. Straightened images and their
frames: `sources/noravank/` and `sources/README.md`.

## 8. Next

1. Check the south side with a photograph whose pose is
   solved on its own (as step 14).
2. The same carved treatment for the west door and the
   west gable in relief.
3. Fit the ruins, houses, east wall and gate by
   triangulation (as step 5), then the older church's
   details.
4. The belfry cornice crests, capitals, the cross's
   scrolls.
5. The web export (end of 5).
