# The Google Play listing

What the app's page on Google Play says, one file
per language (`hy.md`, `en.md`, `ru.md`), copied by
hand into Play Console, Store presence, Main store
listing (Armenian the default, the others under
Translations). Content, not code: one paragraph per
line, as pasted.

Each file: `## Title` (up to 30 characters),
`## Short description` (up to 80) and
`## Full description` (up to 4000), each followed by
its text. `tests/test_store.py` checks the lengths.
No sacred words (CLAUDE.md, Examples).

`feature-graphic.png`: the feature graphic (1024×500,
no transparency), drawn from the logo, the fonts of
`web/fonts/` and the paper of `web/og-image.jpg`.
