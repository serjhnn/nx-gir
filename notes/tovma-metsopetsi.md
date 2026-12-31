# Թովմա Մեծոփեցի. notes on Պատմագրութիւն

Working notes for the modern Eastern Armenian
translation (`books/ashkharhabar/tovma-metsopetsi/
1-patmagrutiun/01.txt`), a machine draft by Claude,
2026-12-16, not yet read by a person.

## The text

One part, from Digilib (see `books/SOURCES.md`).
The 372 paragraph lines were split one sentence to
a line: 1,068 lines, 849 of them text, 69 Contents
entries (the title and the sections Ա.–ԿԹ.; the
edition has a bare `Լ` and no section between ԻԹ.
and ԼԱ., and empty headings ԽԴ., ԾԱ., ԿԳ., ԾԷ.).
The book ends with four headings of the edition's
appendix (2.–5.) with no text, and the heading of
its list of manuscripts; they are translated as
headings.

## Choices

- Section lines (`Ա.`) and the numbers in letters
  with their figures (`ՊԼԵ (1386)`, `Ը. (8)`) are
  copied as printed, the `(=1387)` and `(-1389)`
  forms too.
- Names in their usual modern form: Սամարղանդ
  (Սըմըրղընդ, Սմրղանդ), Թավրիզ, Բաղդադ, Ահմադ,
  Ուլուղբեկ, Շահռուխ, Սպահան (Ասպահան),
  Մանազկերտ, Նախիջևան, Տփղիս, Ուրմիա, Սալմաստ,
  Դելի, Ախալցխա, Արդաբիլ (Արտաւէլ), Շամշուլդե;
  Մըսր is Եգիպտոս. Persian and Turkish words of
  the text stay: ղան, ղադի, մուդառիս, դանիշման,
  մուֆթի, մոլլա, միրզա, խոնդքար, փադիշահ,
  Փեղամբար, շարիաթ, ղարխոռ, խարաջ, քեշիկ, թանկա,
  բահրա, չարեք, դահեկան.
- `աղթարմա` (Armenian Catholics) stays as it is.
- `չաղաթայ` stays: Tamerlane's men.
- The edition's quotations open with `«` and end
  with `ե` (a lost `»`); the translation keeps the
  `«` and drops the `ե`, adding no `»`.
- `[քակել]` (an editor's word, line 445) is kept in
  its brackets as `[քանդել]`.

## Readings to check

Line numbers are those of both files.

- 15: `ղանորէիցն յղեալ զնա առի քէշիկս` read as
  "the khans sent him as a keshik (guard)".
- 60: `գրեցին` read as `գերեցին` (took captive).
- 71: `թաղեալ էր զհայրենի ժառանգութիւնն` read as
  `թողեալ` (had left his inheritance).
- 75: `քըքով աւազակաց` unclear; read as "with
  robbers' chains".
- 94: `ի ջուրն արալու` kept as a name (Արալու).
- 154: `վախից` read as "from the cliffs".
- 164: `զաղիս իւր` read as "her own child".
- 284: `զխախաց եւ զդալն մօր` read as "the mother's
  breast and colostrum".
- 188, 214 and 477–482: two speakers on one
  line, as in the Grabar.
- 239: `յՊԼԸ. (-1389) ամէնի հետ ոչ ելեալ անտի`
  read as "from 1389 he did not leave there".
- 330: the author's own note: he began writing
  fifty years after, so the order is loose.
- Section ԿԲ. ends with the year 1395 among
  events of the 1430s; translated as it stands.
- 1053–1054: `Պ. (800) ամ` twice, as printed.

## How to do the next part

The book is done. A person reading it beside the
Grabar should start with the readings above.

## English

`books/english/tovma-metsopetsi/1-patmagrutiun/01.txt`,
1,068 lines, made by Claude on 2026-12-30 from the
Grabar (not from the modern version), a machine
translation, `machine` in `books/TRANSLATIONS.tsv`;
the check passes.

- Section lines (`Ա.`, `ԿԹ.`) stay in Armenian
  letters, as locked lines (`LOCKED_RE` in
  `nxgir_check.py`): the Contents reads them so.
  The empty headings stay empty.
- The edition's quotations open with `«` and have
  no `»`: kept so in English.
- Names are in `notes/english-names.tsv`. `Արճէշ`
  is Archesh and `Արծկէ` is Artske, two cities.
- Readings as in the modern version (see above),
  e.g. line 60 "took captive", line 71 "had left
  his inheritance", line 164 "her own child".
- Persian and Turkish words stay in transliteration
  (khan, qadi, mudarris, danishman, khondkar,
  kharaj, tanka, dahekan).
