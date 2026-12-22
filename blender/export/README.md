# Noravank: the finished model

Made from the code and data in `blender/` (see
`notes/noravank.md`); rebuild it with the commands below if
the script changes. Sizes are not measured: about 7.5 m per
model unit, good to 15%.

| File | What it is |
|------|------------|
| `noravank.blend` | the Blender scene (4.2 LTS): all buildings, the land, the belfry and facade textures packed in; also the camera `ref_cam_p06` (photo p06 as its background, look through it and turn the opacity) and the plane `ref_N_wall` (p06 straightened onto the north wall; hidden in renders) |
| `noravank.glb` | the same buildings and land for a viewer (no reference camera or plane, no Draco): drop it in <https://gltf-viewer.donmccurdy.com> or Blender; not for the web page, which needs `.gltf` and `.bin` (`blender/web.sh`, never `.glb`: the CSP forbids `blob:`) |
| `noravank-aerial.jpg`, `noravank-east.jpg` | two renders, to check a rebuild against |

Rebuild (Blender 4.2 on the path, about 2 minutes; the
`.blend` needs the folder of the photographs for p06, cut to
2400 px, see `notes/noravank.md`):

    blender -b --factory-startup -P blender/noravank.py \
        -- --glb --no-render
    cp blender/out/noravank.glb blender/export/
    blender -b --factory-startup -P blender/noravank.py \
        -- --refs=PHOTO_DIR --no-render
    cp blender/out/noravank.blend blender/export/

(Without `--refs` the `.blend` has no reference camera and
plane.) Update these files, and commit them, after a change
to `noravank.py` that matters; each is about 7 to 8 MB, and
git keeps every version, so do it rarely.
