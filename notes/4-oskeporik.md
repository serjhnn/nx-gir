# Ոսկեփորիկ: notes on the parts

Working notes gathered while translating Grigor
Tatevatsi's Golden Pouch (Գիրք որ կոչի Ոսկեփորիկ)
into modern Eastern Armenian. Not on the shelf and
not on the Pages site.

Files: `books/grabar/grigor-tatevatsi/4-oskeporik/`
and the translation at the same path under
`books/ashkharhabar/`. Line numbers are the same in
both. The text is the 1746 Constantinople printing,
read from the scan (`books/SOURCES.md`): five parts,
one per volume (Հատոր).

How the book is built: each chapter opens with a
verse or a short heading in capitals, then a list
of points (նախ, երկրորդ, ... տասներկուերորդ),
objections (առարկութիւն, ընդդիմութիւն) and
answers (պատասխանի), proofs from reason
(Aristotle, Plato, Averroes, Dionysius) and
witnesses from Scripture, often counted at the end
(վկայութիւնք ... թուով).

## How to do the next part

1. Cut the Grabar into sentences in place. The
   script of `notes/3-amaran-hator.md`, step 1,
   with two changes: a blank line only where the
   line before ended with `։` (so the title page
   and the poems keep their lines together), and
   no blank line before a `(Գլուխ X)` line (the
   reader takes the line above it as the chapter's
   heading):

   ```python
   import re, sys
   p = sys.argv[1]
   lines = open(p).read().split("\n")
   cut = re.compile(
       r"(։+)(\s*\))?\s*(?=[^\s)])")
   def sub(m):
       close = ")" if m.group(2) else ""
       return m.group(1) + close + "\n"
   out = [lines[0]]
   prev = ""
   for ln in lines[1:]:
       s = ln.strip()
       if not s:
           prev = ""
           continue
       brk = prev == "" or re.search(
           r"։\)?$", prev)
       if (out[-1] != "" and brk
               and not s.startswith("(Գլուխ")):
           out.append("")
       part = cut.sub(sub, s)
       out += [x.strip()
               for x in part.split("\n")]
       prev = s
   open(p, "w").write("\n".join(out) + "\n")
   ```

   Check that only line breaks changed and that
   the Contents (☰) list the same chapters before
   and after.
2. Translate line for line, in chunks of about 90
   lines, and run the check of
   `TRANSLATION_GUIDE.md` (section 6) after each.
   A partial file can show a Contents mismatch
   (lines of points, Երկրորդ՝ ..., are taken as
   entries when no Գլուխ line is in it yet): only
   the whole part counts.
3. The title line: `Գիրք, որ կոչվում է Ոսկեփորիկ ·
   N/5`. `(Գլուխ X)` and `Գլուխ X։` stay as they
   are; `Հատոր Առաջին։` is `Հատոր առաջին։`.
4. Part 02 (pages 146-207) is clean. Parts 03-05
   are mostly the OCR model's output (pages
   270-584, about one word in ten to fifteen
   wrong): proofread them first (`notes/todo.md`),
   or the translation follows the misreadings.

## Part 1 · Հատոր Ա, Գլուխ Ա-ԺԴ

`01.txt`, 1,421 lines, on God and the Trinity.

- 3-19: the title page (lines as printed; the
  words cut at the line ends, Տա / թեւացւոյն, are
  cut in the same place).
- 21-39: the publishers' preface (the name of the
  book, the gold of Havilah, the ark, Aaron's rod;
  the book of Grigor Vkayaser bound with it).
- 41-71: the list of the fourteen chapters.
- 73-77: the poem on the author (four lines and a
  half, kept as printed).
- 79-140: Գլուխ Ա, without a heading: the
  kingdom of heaven like a treasure hidden in a
  field, ten meanings of kingdom; to brother
  Mashdus.
- 142-181: Գլուխ Բ: the three beginnings (God,
  love, prudence); the author's foreword.
- 183-261: Գ, on theology: the five ways God is
  known, the four questions (is it, what is it,
  of what kind, why).
- 263-313: Դ, against those who say there is no
  God (Epicurus).
- 315-423: Ե, that God is: ten proofs from reason,
  then faith, Scripture, comparison, the saints,
  the creatures.
- 425-582: Զ, against many gods: the causes of
  idolatry, its kinds, against the worship of
  demons, of the stars, of idols.
- 584-697: Է, against two gods (the Manicheans):
  five objections and the answers.
- 699-832: Ը, that God is one: twelve proofs, the
  Scripture, four things to know about one.
- 834-879: Թ (the heading not yet read): against
  Sabellius, the Jews and the pagans.
- 881-1130: Ժ, that the Trinity is true: sixty-two
  witnesses of Scripture, ten from the
  philosophers, ten images (the sun, the soul,
  Adam, Eve and Seth, the apple ...).
- 1132-1203: ԺԱ, against Arius; light from light.
- 1205-1283: ԺԲ, the Holy Spirit, against
  Macedonius.
- 1285-1383: ԺԳ, against those who say the Spirit
  proceeds from the Father and the Son: questions,
  images, witnesses.
- 1385-1421: ԺԴ (the heading not yet read): the
  equal names of the three persons, and a short
  confession of the Trinity (from 1413).

Terms:

- Աստուած with the mark, ա՟ծ, is Աստված; ս՟բ
  սուրբ; տ՟ր Տեր; ք՟ս Քրիստոս. The persons are
  Հայր, Որդի, Սուրբ Հոգի, with capitals.
- էութիւն էություն, գոյացութիւն գոյացություն,
  պատահումն պատահում, ստորոգել ստորոգել,
  ունակութիւն and պակասութիւն ունակություն and
  պակասություն (habit and privation), բղխումն
  բխում, անձնաւորութիւն անձնավորություն.
- `է` used as a noun (being, that which is) stays
  `է` (`բոլորովին է է`, `էի մեջ`): modern
  Armenian has no better word, and the argument
  plays on it.
- Grabar `թէ` before a quoted saying of the
  opponents is a colon or a comma; the quotations
  keep the parentheses of the print, with the
  unclosed ones left unclosed (101, 117, 385,
  1253).

Notes on the text:

- 308: Չորրորդ follows Երկրորդ, with no Երրորդ;
  kept.
- 640: ա՟ծ ստեղծանէ զչարն ՚ի մարդկանէ եւ թէ ՚ի
  դեւաց, read as it is (God creates the evil one,
  of men or of demons: the one who then became
  evil).
- 919: Դարձեալ՝ իսկ, Հայր. բան, Որդի. է, Հոգին
  ս՟բ: three words taken as figures of the three
  persons; kept as words, it is not clear from
  which verse.
- 1078: Եւ թէ ասէ հակառակն ունի ա՟ծ բան. այլ
  արարած է: the subject of արարած is the Word,
  added in parentheses.
- 1183: վ՟ս պատերազմութ՟ե ("for war") makes no
  sense; read as պարզութեան (purity), a slip of
  the print or of the reading.
