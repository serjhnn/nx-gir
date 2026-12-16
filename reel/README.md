# The fonts reel

A 47-second Instagram Reel (1080x1920, 30 fps) about
how nxGir Dzeragir and nxGir Bolorgir were made:
`nxgir-fonts-reel.mp4`. Its silent audio track is
there because Instagram wants one; add music in the
app.

## Make it again

    sh reel/make.sh            # the video, ~1.5 min
    sh reel/make.sh 3,13.5     # stills in shots/

Run from the repository root. Needs Pillow, numpy,
scipy, ffmpeg and Playwright for Node (in the cloud
container it is in `/opt/node-tools/node_modules`,
which `make.sh` uses unless `NODE_PATH` is set).

- `prep.py` writes `build/` (kept in git, ~600 KB,
  so the reel can be made again as it is): the
  letters (`sources/w541/letters/`) and red capitals
  (`sources/w541/capitals/`) as ink on transparent
  ground, page 163 of W.541 with the boxes of its
  pieces of ink, and the two fonts from `web/fonts/`.
- `reel.html` + `reel.js`: the scenes, drawn on a
  canvas by `render(t)`. `SCENES` holds each scene's
  start; a scene is a function in `S` that draws
  itself and returns its opacity (fades go through
  black).
- `record.js` calls `render()` for every frame and
  pipes the screenshots into ffmpeg. Stills go to
  `shots/`, not in git.

## Rules for the picture

- Captions sit in the top band (`cap()`, y 330; the
  step pill above it at 250). Instagram covers the
  bottom ~30% (the caption, the account name) and a
  column of buttons on the right, so the content is
  centred at x 500 (`CX`), not 540, and ends above
  y ~1450.
- No sacred words in the words shown
  (CLAUDE.md, Examples).
- The averaging scene (step 3) is an illustration:
  the average itself shifted 14 times, not the
  copies.
- The numbers in the captions come from
  `sources/w541/README.md`; change them together.

# The Library reel

A 37-second Reel (1080x1920, 30 fps) of the
Library's shelf of covers: the kinds and centuries,
the kinds drop-down, the Starred and Reading tabs,
the list view. Not kept in git.

    sh reel/library.sh [out-dir]
    PAPER=candle sh reel/library.sh [out-dir]

    BLUR=8 PAPER=candle sh reel/library.sh [out-dir]

(`PAPER`: a paper of the site, `PAPERS` in
`js/reader.js`; the video is named after it. `BLUR=8`:
motion blur, 8 shots a frame, the first half of
them averaged (`SHUTTER=0.5`, as a film camera's
shutter), the page's own animations slowed 8 times
to keep their pace; about 5 minutes. With 4 shots
and the shutter open all the frame, fast scrolls
showed 4 sharp copies, not a blur.)

Run from the repository root (Node with Playwright,
ffmpeg). `library.sh` starts `nxgir web` on a free
port with a throwaway state; `library.js` stars a
few books and saves positions in three (`STARS`,
`READ`; `pos` is `[line, 0]`), then records the
real page on a phone screen (432x768 points at 2.5
pixels a point) frame by frame: the scroll, the dot
and the captions are set for each frame, then the
frame is shot (about 35 ms a frame, near real time,
so the page's own animations keep their pace);
ffmpeg makes them 30 fps with a silent sound track.
Not Chrome's screencast (it dropped frames and the
scrolling juddered) nor virtual time (a paused clock
draws no frame to shoot).

- The story is `story()`, counted in frames:
  `hold(ms)` shoots the frames of ms, `cap(text,
  ms)` shows a caption in the top band for a while
  (the covers under it show again), `tap()` moves
  the dot and presses, `scroll(dy, ms)` scrolls
  eased at both ends, `under()` puts a thing just
  below the stuck tabs.
- The page is `/en/`, the captions English.
- Look at frames after the pages change
  (`ffmpeg -ss 20 -i reel.mp4 -frames:v 1 f.png`):
  the selectors (`.kind-drop`, `#tab-starred`,
  `.lib-view`) break with the UI.
- No sacred words in the books shown or starred.

# The Read aloud reel

A Reel of about 40 seconds (1080x1920, 30 fps) of
Read aloud, its first step: the switch in ⚙, the
part scrolled to the line to start from, Listen,
the voice coming once, then about 16 s of Anania
Shirakatsi on his own life (`LINE` 7 to `LAST` 8:
he longs for numbers; no one in Armenia knew
philosophy), its line lit. With the voice's own
sound. Not kept in git.

    sh reel/tts.sh [out-dir]
    PAPER=plain sh reel/tts.sh [out-dir]

(`PAPER`: a paper of the site, `PAPERS` in
`js/reader.js`; the Old book, `parchment`, by
default.) Needs the voice in `web/tts/`
(`python3 scripts/fetch-tts.py`), Node with
Playwright, ffmpeg; about a minute.

- The frames keep to the clock, not to the shots
  as in the Library reel: the voice plays in real
  time, so frame i is shot at i/30 s and a late
  shot is written again (a few doubled frames
  while the voice is made).
- The sound: `AudioBufferSourceNode.start` and
  `stop` are wrapped in an init script, which keeps
  each sentence's PCM with the time it started and
  stopped; after the recording they are laid on
  the video's time line and muxed in.
- The page fills the frame (432x768 points), as
  in the Library reel, so the player is low, where
  Instagram's caption may cover it. (A shorter page
  with the paper below it kept the player clear,
  but the user saw the band as empty space.)
- The dot's moves end on their target even when
  late shots skip frames (a slow start once made a
  tap miss ⚙).
- The text is in nxGir Dzeragir at the default
  size (one size bigger was too large); being
  large, it keeps the paragraph after `LAST` below
  the screen (in Arian Grqi a row of it showed
  under the tab bar).
- It ends as the line after `LAST` is lit (the
  page then turns to the next line, which names
  Christ: CLAUDE.md, Examples), the voice faded
  out over its last 0.4 s.
- The captions are `story()` in `reel/tts.js`;
  look at frames after the player changes
  (`.tts-listen`, `.tts-row`, `.tts-at`).
