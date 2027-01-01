# Կորյուն, Մաշտոցի վարքը: notes on the translation

Working notes for the modern Eastern Armenian
translation of Koriun's *Վարք Մաշտոցի* (Digilib book
252). Grabar: `books/grabar/koriun/1-vark-mashtotsi/`;
translation at the same paths under
`books/ashkharhabar/`. Status: `machine` (made by
Claude on 2027-01-01, not yet read by a person).

## What the files hold

Digilib gives four editions of the same text. The
library keeps M. Abeghyan's (Yerevan) alone:
`01.txt`, one part, chapters `[Գլուխ Ա]`-`[ԻԹ]`.
The other three, each with its machine translation,
are in `sources/koriun/` (not on the site):

- `grabar-matevosyan.txt`: A. Matevosyan (Yerevan).
  On Digilib it is the Abeghyan text again, line for
  line, but for its heading; its translation is the
  same too.
- `grabar-ananean.txt`: H. P. Ananean (Venice), with
  its paragraph numbers 1.-94., its own sentence cuts
  and a few readings of its own: `Յեփթայեայն` for
  `Նեբրոտայն`, `Պակիդաս` for `Բաբիլաս`, and added
  words (`ըստ մարմնոյ`, `ձայնատուր նշանագրաւք`,
  `Խադունի ազգաւ`, `Արզնականի`).
- `grabar-fntglean.txt`: G. Fntglean (Jerusalem,
  1930), with no chapter marks, the old `՚ի`, a stray
  `՚՚Ի` (line 20) and a sentence cut at `՝։` (lines
  191-192); its heading `Ի ԿՈՐԻՒՆ ԱՇԱԿԵՐՏԷ ՆՈՐԱ` is
  translated `ՆՐԱ ԱՇԱԿԵՐՏ ԿՈՐՅՈՒՆԻՑ`.

Counted in words, Ananean's text is about 84% the
same as Abeghyan's and Fntglean's about 90%; most of
the rest is spelling and punctuation.

## Choices

- Title line: `Կորյուն, Մաշտոցի վարքը · 1/1`; the
  edition lines as `X-ի հրատարակություն, City,`
  (the Grabar's trailing comma kept).
- Quotations: the Grabar opens them with `«` and
  closes them with `ե` (a lost `»`). The translation
  keeps the `«` and drops the `ե`; no `»` is added,
  because the check counts marks against the Grabar.
  A reviewer may prefer to add the `»` everywhere and
  change the source to match.
- The editors' `[ ]` words are kept in `[ ]`,
  translated (`[առնէ]` → `[է բարձրացնում]`,
  `[խորհէի]` → `[խորհում էի]`). Words added for the
  sense stand in `( )`.
- Names in their usual modern forms: Մաշթոց/Մաշտոց as
  each edition writes it, Սահակ, Վռամշապուհ,
  Հազկերտ, Գողթն, Սյունիք, Տաշիրք, Գարդման, Օշական,
  Աշտիշատ, Կոստանդնուպոլիս; the heretics
  `Բորբորիանոս`/`բարբարիանոս` → բորբորիտներ (in
  Fntglean once `բարբարոսաց` → բարբարոսներ, as
  printed).
- `ԶԱԶՔԱՆԱԶԵԱՆ Ազգին`, the opening word: `the
  nation of Ashkenaz` (Ասքանազ, the forefather of the
  Armenians in the old genealogies): `Ասքանազյան
  ազգի`, in English `the Nation of Ashkenaz`.
- Bible quotations are translated from Koriun's
  Grabar, not taken from a modern Bible.

## Readings to check

- `01.txt` 38 (Matevosyan 36): `անարգամեծարն` read as
  "who honours the despised".
- `01.txt` 127 (Matevosyan 125, Ananean 120): the Samosata of the
  editions, `Սամուսատական`/`Սամոստական`, written
  Սամոսատ.
- `01.txt` 192 (Matevosyan 190, Ananean 187): `որեարն` read as "son" (the
  Mamikonean son Վարդան); unclear in all editions.
- `01.txt` 240 (Matevosyan 238, Ananean 240): `դիմոսական անդրուար` read
  as "the public post-carriage".
- Ananean 237: `ակումիտ անուն` kept as a name,
  `ակումիտ` (the "sleepless" monks' title).
- Fntglean 177: `յորոց եւ իմ անարժանիս ելեալ` read
  as "of whom, I, unworthy, (say some) rose"; the
  other editions have `գտան արժանիք`. Probably a
  misprint; translated as printed.
- Fntglean 287: `Տիտոս` where the other editions have
  Timothy; kept as printed (a slip of the edition).
- Fntglean 290: `ըստ տէրունական հասակին` (the others:
  `ծերունական`), translated as printed.
- Fntglean 184: `Անտիոխ` where the others have
  Anatolius; kept.
- Ananean 417: `[ի կատարումն դարձուցից
  եւ եւս զբանս]` translated as a sentence of the
  author's.

## English

`books/english/koriun/1-vark-mashtotsi/01.txt`, 414
lines, Abeghyan's edition, made by Claude on
2027-01-01 from the Grabar (the modern version only
as a help), a machine translation, `machine` in
`books/TRANSLATIONS.tsv`; the check passes. The
other three editions have no English.

- Chapter lines (`[Գլուխ Ա]`, `[Բ]`) stay in
  Armenian letters, as locked lines.
- Quotations open with `«` and have no `»`, as in
  the Grabar (and in Tovma Metsopetsi's English).
- Names and terms: `notes/english-names.tsv` (the
  Koriun lines at its end). Vram is Bahram V and
  Kirman Bahram IV, kept as Koriun names them.
- The same readings as the modern version (above);
  `ԶԱԶՔԱՆԱԶԵԱՆ Ազգին` is "the Nation of Ashkenaz".
