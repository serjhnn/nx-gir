# Ամառան հատոր: notes on the parts

Working notes gathered while translating Grigor
Tatevatsi's summer volume (Գիրք քարոզութեան որ կոչի
Ամառան հատոր) into modern Eastern Armenian. Not on
the shelf and not on the Pages site: for later use
(a table of contents, the welcome page, indexes).

Files: `books/grabar/grigor-tatevatsi/3-amaran-hator/`
and the translation at the same path under
`books/ashkharhabar/`. Line numbers are the same in
both. Each part is cut at the Digilib chapter
groups (ԳԼՈՒԽ Ա-Ե, Զ-Ժ, ...); a sermon's heading
gives its text, then the verse, then `(Գլուխ ...)`.

How the sermons are built: a short opening, then
the text cut into numbered "heads" (նախ, երկրորդ,
... տասներորդ), often with questions (հարց) and
answers (պատասխանի), many comparisons from nature
(ants, bees, the body, seeds, the sea), and a
closing prayer with the doxology.

## How to do the next part

Parts 1–24 are done: the whole volume. The
steps below are kept for a part done again:

1. Split the Grabar into sentences in place (the
   file from Digilib has long paragraphs):

   ```python
   import re, sys
   p = sys.argv[1]
   lines = open(p).read().split("\n")
   cut = re.compile(
       r"(։+)(\s*\))?\s*(?=[^\s)])")
   def sub(m):
       close = ")" if m.group(2) else ""
       return m.group(1) + close + "\n"
   out = []
   for i, ln in enumerate(lines):
       if i == 0:
           out.append(ln)
           continue
       if not ln.strip():
           continue
       if out[-1] != "":
           out.append("")
       part = cut.sub(sub, ln.strip())
       out += [x.strip()
               for x in part.split("\n")]
   open(p, "w").write("\n".join(out) + "\n")
   ```

   One sentence per line, cut after `։` (a run
   `։։` and a closing `)` stay on the line); a
   blank line where a Digilib paragraph ended.
   Count the places where `։` had no space after
   it, for `books/SOURCES.md`.
2. Translate line for line into
   `books/ashkharhabar/.../NN.txt`, in chunks of
   about 75 lines:
   - title line: «Քարոզգիրք, որ կոչվում է Ամառան
     հատոր · N/24»; `(Գլուխ. X)` becomes
     `(Գլուխ X)`; chapter group lines
     (`ԳԼՈՒԽ ԼԱ-ԼԵ`) stay as they are;
   - reformed spelling, `և`/`Եվ`, never `եւ`;
   - quotations keep the Grabar's parentheses;
     no square brackets; a leading `*` is kept;
   - repeated passages and odd numbering are kept
     (see "Notes on the text" below).
3. Check: same line count as the Grabar, blank
   lines at the same places, no `։` inside a line
   (except where the Grabar has it), no Latin
   letters, no `եւ`. The Contents (☰ in the web
   reader) must list every sermon of the part, in
   the Grabar and the translation alike, each with
   its heading (not its verse); it finds them by
   the `(Գլուխ X)` lines, so keep those and the
   group lines as they are:

   ```sh
   python3 -c "
   import sys; sys.path.insert(0, 'scripts')
   from nxgir_reader import contents
   for s in ('grabar', 'ashkharhabar'):
       p = f'books/{s}/grigor-tatevatsi/3-amaran-hator/NN.txt'
       for c in contents(open(p).read().splitlines()):
           print(c['line'] + 1, c['n'], c['title'][:50])
   "
   ```

   If a sermon is missing or shows its verse, fix
   `contents()` (and its test), not the text.
4. Update `books/SOURCES.md` (file range, the `։`
   count, the part's sermons in the translation
   note), add the part to `books/TRANSLATIONS.tsv`
   as `machine` (a test fails without it) and add
   a "Part N" section here.
5. Run ruff and pytest, commit, push to the
   session branch, then ask before `main`.

## Part 1 · ԳԼՈՒԽ Ա-Ե (sermons 1–5)

Opens with a prayer to the Holy Spirit and the title
of the book: "second volume" of Grigor's sermons
(the winter volume is the first), by Grigor
"Եռամեծ", pupil of Hovhannes Vorotnetsi.

- Ա: Ps 118:35 «Առաջնորդեա ինձ ի շաւիղս
  պատուիրանաց քոց». Two ways of life, good and
  evil; the good is natural to man, evil came
  later (from Satan and from free will); God's law
  turns us back; how the law is kept.
- Բ: the beginning of the Ten Commandments, Ex
  20:2–3 («Ես եմ Տէր Աստուած քո...»); body and soul,
  idolatry.
- Գ: «Մի սպանաներ, մի շնար, մի գողանար...», Ex
  20:13; the commandments of the second table.
- Դ: the Ten Commandments in general.
- Ե: the ten plagues of Egypt, Wis 11:16 «Որով ոք
  մեղանչէ, նովին եւ տանջի».

## Part 2 · ԳԼՈՒԽ Զ-Ժ (sermons 6–10)

- Զ (line 5): visions and dreams, Hos 12:10. Five
  ways God warns (reason, visions and dreams, body
  signs, animals, signs in the sky); four kinds of
  dreams (natural, from the humours, demonic,
  divine vision); why the unworthy see visions
  (Pharaoh, Nebuchadnezzar, Balaam, Caiaphas);
  Joseph's interpretation; seven as a holy number;
  the kinds of famine (of bread, of the word, of
  works, of faith, the "famine" after death);
  storing up treasure in heaven, almsgiving.
- Է (line 122): «Հայեաց ի քեզ, գուցէ լինիցի բան
  ծածուկ ի սրտի քում», Deut 15:9. Ten meanings of
  "look to yourself": the soul's eyes; soul, body,
  possessions; the virtues (3 divine, 4 human);
  the seven deadly sins (and Evagrius' eight
  thoughts); the seven sacraments; each rank of
  clergy (catholicos to dpir; nine ranks like the
  nine choirs of angels); rulers and judges; the
  six things praised in the world; men, women, old,
  young, rich, poor, masters, servants; clergy and
  lay people.
- Ը (line 335): the Holy Trinity, John 4:24 «Հոգի
  է Աստուած». Witnesses from Scripture (long list
  of OT verses), from the philosophers (ten
  arguments: goodness shares itself, intellect and
  will, three dimensions, Aristotle on order), and
  from the teachers' images (sun, light and heat;
  mind, word and breath; Adam, Eve and Seth; root,
  tree and fruit; sea, river and spring; the apple's
  taste, smell and colour). Why "one God" does not
  exclude the Son and the Spirit (four senses of
  "one").
- Թ (line 504): the Lord's Prayer I, Luke 11:2.
  Why this prayer is above all others; six ways God
  is called Father (by nature, creation, rebirth,
  teaching, care, inheritance) and six ways he is
  our Father; ten good things in "Father"; the
  unworthy who say "Father" (six blasphemies);
  four ways one becomes a son of Satan (will,
  works, likeness, image) and Satan's "features";
  why "our" and not "my"; ten reasons for "in
  heaven"; six ways to rise to heaven; the
  prodigal son read as Adam and the sinner (the
  kiss, robe, ring, shoes, fatted calf).
- Ժ (line 677): the Lord's Prayer II. Priesthood of
  the law and of grace; ten works that make us
  worthy to say "Father"; «Սուրբ եղիցի անուն քո»;
  «Եկեսցէ արքայութիւն քո» (four reasons; the
  variant «եկեսցէ հոգի քո սուրբ»); each petition
  addressed to a person of the Trinity.

## Part 3 · ԳԼՈՒԽ ԺԱ-Ի (sermons 11–20)

- ԺԱ (line 5): the Lord's Prayer III, from «Եղիցին
  կամք քո» to «Ամէն». Five causes of sickness and
  health of body and soul; God's will as health;
  "on earth as in heaven" (angels, wine and its
  lees); daily bread (four meanings; "today",
  against care for tomorrow but not against work);
  forgiving debts (six meanings; God learns from
  us; harm of not forgiving; the unforgiving
  servant); temptation and evil (Satan's names; the
  bait and the hook); the doxology and Amen.
- ԺԲ (line 177): faith I, Heb 11:6. Isaiah's three
  ways to know God; what faith is (Paul, Dionysius);
  faith sees more than mind or eye (four proofs);
  where faith comes from (light of nature, of
  grace, of glory); faith is in the intellect, ruled
  by the will; three kinds (demons', dead,
  living); the fourteen steps of faith on Jacob's
  ladder (7 of the Godhead, 7 of Christ's
  economy) and a creed built from them.
- ԺԳ (line 355): faith II, Jas 2:20 «Հաւատք առանց
  գործոց մեռեալ են». Faith given at baptism; how
  Christ "does not know" a man (four reasons); two
  kinds of faith (confession, trust in Scripture);
  ten differences between dead and living faith;
  why works are needed though the kingdom is free
  (ten reasons; images: two oxen, two wings, root
  and fruit, foundation and building: gold, silver,
  stones against wood, hay, reed); ten goods of
  faith; the many kinds of unbeliever.
- ԺԴ (line 600): faith, hope and love, Gal 5:6.
  Three lights (reason, the written law, the
  gospel); differences of the three virtues and
  their order; why love is the greatest (four
  ways); how faculties gone astray are set right.
- ԺԵ (line 685): hope, Rom 5:5 «Յոյս ոչ երբէք
  ամաչեցուցանէ». What hope is; hope and faith
  compared; why hope does not shame (hoping in
  Christ, not in men); the goods of hope; despair.
- ԺԶ (line 757; group ԳԼՈՒԽ ԺԶ-Ի starts): love I,
  John 15:12, from "another" (Յայլմէ) preacher. Love
  unites (the body, the elements, the heavens, the
  ranks of angels); four unions of the Church's
  members; ten ways members of a body love each
  other; six ways Christ loved us; animals love
  their kind (pigs and dogs).
- ԺԷ (line 874): love II, also "from another".
  Four properties of holy love; why we must love
  (one father Adam; nature teaches unity; the
  neighbour is precious: blood, angels, image;
  members of one body); "love your neighbour as
  yourself" (three meanings); seven degrees of
  love; love as a compass; discord.
- ԺԸ (line 1018): virtue, Aristotle «Գովելի են
  գեղեցիկքն...». The three parts of the soul; what
  virtue is (teachers, Aristotle's mean); divine and
  human virtues and their opposites; moral,
  economic and political virtue; works of each
  virtue and vice (prudence, courage, temperance,
  justice, liberality, magnanimity); a fallen
  priest may not celebrate; ten praises of virtue.
- ԺԹ (line 1184): prudence, Eccl 1:18 «Որ յաւելու
  ի գիտութիւն, յաւելու ի ցաւս». The soul's four
  gifts kept after the fall; why the wise grieve
  (ten reasons; the shipwreck seen from shore);
  heretics' words as wild honey, holy words as
  true honey; the fool cannot be beaten out of his
  folly (ten reasons).
- Ի (line 1324): wisdom, Prov 3:13 «Երանեալ է այր
  որ եգիտ զիմաստութիւն». Practical wisdom (moral,
  acquired, divine) and theoretical wisdom (God,
  Christ, the Spirit, faith and hope, meditation on
  good works, Greek natural philosophy, which saved
  some pagans in Christ's descent to hell); ten
  praises of wisdom (the hidden treasure, the tree
  of life, the way, creation by wisdom).

## Part 4 · ԳԼՈՒԽ ԻԱ-ԻԵ and ԻԶ-Լ (sermons 21–30)

- ԻԱ (line 5): courage and work, Rom 12:11 and Prov
  6:6 «Ով վատ, երթ առ մրջիւնն». Four proofs that man
  is made for work; what the ant teaches (zeal and
  three kinds of wisdom); the bee as theoretical
  virtue (ten reasons).
- ԻԲ (line 112): work, Gen 2:15 «գործել եւ պահել».
  Ten meanings of tilling and keeping Eden; bodily
  work and its reasons; farming the best of crafts
  (six reasons).
- ԻԳ (line 171): farmers, Prov 24:30. The parable
  of the sower read three ways; four crafts (good,
  evil, two mixed); man as field and vineyard (ten
  reasons); why a sermon ends with a blessing
  (text, prologue, sermon, exhortation, blessing as
  seed, ploughing, sowing, harrowing, watering).
- ԻԴ (line 315): the idle, Ps 48:10 «Վաստակեա
  յաւիտեան». Bread of soul and body; four kinds
  (work and eat, etc.); Solomon's ten sayings on the
  sluggard (the door on its hinge, "a lion in the
  way", poverty like a runner); summer and winter.
- ԻԵ (line 499): sleep, Luke 22:46. Four kinds of
  sleep and of wakefulness; what dreams are
  (Gregory of Nyssa: the vegetative soul); ten ways
  sin is like sleep; why we must wake (the cock
  that crows three times, church bells rung three
  times); old age.
- ԻԶ (line 622; group ԳԼՈՒԽ ԻԶ-Լ starts): lawful
  marriage, Heb 13:4. Ten honours of marriage
  against fornication; three ways marriage is
  defiled (excess, forbidden days: Sun, Wed, Fri,
  fasts; manner); why adultery is forbidden;
  Solomon's twelve warnings; the sea of desire.
- ԻԷ (line 759): justice I, Hos 10:12 «Սերմանեցէք
  զարդարութիւն». Four witnesses (nature, will,
  mind, Scripture); how justice is sown and its
  fruit; ten reasons for the image of the seed;
  what justice is and its kinds (soul and body,
  this life and the next, toward God and men, in
  trade, of the tongue, of judges, in marriage).
- ԻԸ (line 895): justice II, Ps 10:8. Justice with
  mercy and without; four useless justices (the old
  law, Jephthah's and Herod's oaths, outward purity,
  the Novatians' ban on marriage and meat); "a just
  man perishing in his justice" (the Pharisee and
  the publican; the Jews and the law); wisdom
  helping more than ten rulers.
- ԻԹ (line 1026): justice III, Ps 118:121. Man made
  just (six proofs); six causes of sin; six helpers
  of the just man around him.
- Լ (line 1097): just weights and trade, Prov 11:1.
  Weight, measure and cubit; ten goods of fair
  measure; just profit; ten sins of the cheating
  merchant (կուղբակ "thief's yard"); man as a pair
  of scales (soul and body); scales of love, of
  loan, of repayment.

## Part 5 · ԳԼՈՒԽ ԼԱ-ԼԵ and ԼԶ-Խ (sermons 31–40)

- ԼԱ (line 5): wrongs and false accusation, Eccl
  4:1. Ten ways of wronging; "better the dead and
  the unborn".
- ԼԲ (line 103): the seven sacraments and baptism,
  John 3:5. Why the rite was handed down by word
  and uses bodily signs; why seven sacraments; the
  godfather; ten reasons why women do not enter at
  baptism; renouncing to the west, confessing to
  the east; triple immersion as death and burial;
  anointing, and why the Armenians anoint in a
  hidden way; priests may confirm; no rebaptism.
- ԼԳ (line 333): baptism, Zech 3:9. Birth from the
  font and bodily birth (six likenesses, six
  differences); three births (body, grace, glory);
  faith, baptism and anointing and the Trinity;
  warm water, myron, light, cross; confirmation on
  the forehead; old and new Adam; circumcision of
  the heart.
- ԼԴ (line 505): communion, John 6:52. Names of the
  sacrament; the liturgy explained (incense,
  psalms, readings, alleluia, creed); three
  unworthy classes sent out; confession.
- ԼԵ (line 620): communion, continued. Three worthy
  classes; washing of hands; kiss of peace; words
  of God, angels and men, three languages; the two
  blessings (institution, epiclesis); twelve
  reasons for bread and wine; one loaf, against
  the Franks; accidents and substance; against the
  dyophysites; the saints remembered; elevation;
  ten qualities of the host.
- ԼԶ (line 776; group ԳԼՈՒԽ ԼԶ-Խ starts, "from
  another"): the Liturgy, Matt 26:26. Union through
  the five senses; why hidden under bread and
  wine; four essentials (true priest, matter,
  words, intention); five objections answered
  with natural images (star and serpent-stone,
  mercury and sulphur, petrifying waters; the sun
  in a mirror; the widow of Zarephath; many places
  at once; Isaac and Jacob for the accidents).
- ԼԷ (line 905): ordination, Ps 131:16. Dionysius'
  definition of hierarchy; order everywhere
  (angels, heavens, elements, cities); likeness to
  God: purify, illumine, perfect (deacon, priest,
  bishop); the priest as angel, mediator,
  watchman, salt, elder; the lazy and the active
  priest.
- ԼԸ (line 1052): the priesthood, Ps 109:4. The
  angelic hierarchy; demons have no priesthood or
  prophecy; old and new priesthood (tabernacle as
  type); the nine ranks (doorkeeper, reader,
  exorcist, candle-bearer, dpir, deacon, priest,
  bishop, catholicos); the rite: tonsure, key,
  kneeling, laying on of hands, Gospel on the
  bishop's head, the kiss; only priests give the
  right hand; a closing charge to priests.
- ԼԹ (line 1274): monks, Luke 14:27. Dionysius'
  three graces and the classes of the church (five
  orders to be purified, the people, the monks as
  «կամարար»); six meanings of «միայնակեաց»;
  monozon and skemavor; what a monk may not do;
  the rite: renouncing (loved ones, goods,
  pleasures; will, evil thoughts, pride), tonsure
  in five places, the habit (five garments, four
  more for the skemavor, the Egyptian fathers);
  priests and deacons who become monks only change
  dress; communion at the end.
- Խ (line 1360, "from another"): the orders, Lev
  21:6. Order in the Trinity, angels, heavens (the
  seven planets with Armenian and Arabic names),
  elements, plants, animals, men; seven church
  orders like seven planets. Part one: what Christ
  wants of ministers: good birth, full age (25),
  no blemish: the twelve bodily blemishes of Lev
  21 read as twelve blemishes of the soul; which
  bodily defects bar a priest; eunuchs (three
  kinds, the Nicene canon). Part two: six
  essentials of ordination (a bishop, the matter
  handed over, the words for each of the seven
  orders, a man, baptised, true intention); nine
  seals; essentials vs accidents of a rite.

## Part 6 · ԳԼՈՒԽ ԽԱ-ԽԵ and ԽԶ-Ծ (sermons 41–50)

- ԽԱ (line 5, "from another"): the priesthood, Ps
  131:9 «Քահանայք Քո զգեցցին զարդարութիւն». Three
  spiritual degrees (nature, grace, glory) and
  order in each; why many orders (three reasons;
  Moses' seventy elders; the queen of Sheba);
  Solomon's throne with six steps; three honours of
  priests: the six vestments (խոյր, շապիկ, գօտի:
  Elijah's leather belt and Christ's golden one,
  ձեռնուրար and բազպան, ուրար, նափորտ, each read
  as the Passion and as a virtue), the tonsure as
  a round crown (four reasons), the seat at
  Christ's table above the angels; four reasons
  for purity (the ark, the cupbearer, one dish,
  God's works).
- ԽԲ (line 124): priests, Mal 2:7 «Շրթունք
  քահանային զգուշասցին գիտութեան». The lips that
  keep knowledge (eight ways; no pork, no clipped
  psalms: Satan takes the remainder); "the law
  from his mouth"; sixteen likenesses of the priest
  to an angel. Questions: why monks wear wool and
  not linen (ten reasons each for wool and for the
  linen of the old law); the loose robe of the
  clergy; why they are called «ժառանգաւորք»; why
  Christ went to the wedding and turned water into
  wine (ten reasons; the six jars; water and wine
  as advice to the married).
- ԽԳ (line 249, "from another"): confessors, Mal
  2:7 again. Four reasons the confessor needs
  knowledge; seventeen rules: the right remedy for
  each sin, penance by time, age, sex and rank,
  none for the dying, no money for confession, the
  seal (a locked chest that breaks before it
  opens), purges and binders for the soul, gentle
  words before the lancet; one who led others
  into sin must bring them back (spiritual theft;
  the robber must clothe whom he stripped).
- ԽԴ (line 298): marriage I, Gen 1:27. "Not good
  to be alone"; why woman is good though she
  caused the fall (God's goods are not stopped by
  one sin; why God spares sinners: six reasons);
  without the fall no incarnation (felix culpa);
  against a corruptible paradise with sexual
  generation (seven proofs; Gregory of Nyssa; the
  Muslims' bodily paradise); how men would have
  multiplied (like angels, like lamps lit from
  one); betrothal, consent, blessing, union; three
  goods of marriage (faith, offspring, sacrament);
  impediments; the two bonds and two deaths.
- ԽԵ (line 421): marriage II, Gen 2:21. Only the
  heading: no text follows on Digilib.
- ԽԶ (line 426; group ԳԼՈՒԽ ԽԶ-Ծ starts): marriage
  III, Eph 5:32 «Խորհուրդս այս մեծ է». The seven
  sacraments; betrothal and the ring (ten
  meanings: faith); the wedding as the incarnation
  (ten properties of Adam's rib and the Virgin's
  blood) and as Christ's union with the Church
  (ten more); the bride at the left, then the
  right; seven garments and seven gifts (four of
  the body, three of the soul); dowry, gifts, veil,
  crown, red and white thread; no crown at a second
  marriage; three days of feast (Adam and Eve's
  three happy hours) and the crown taken off on
  the eighth day.
- ԽԷ (line 609): sins I, 1 John 5:16 «եւ են՝ որք
  մահու չափի են». Natural discernment; sins of
  ignorance, of weakness and of will; twelve
  differences between unwilling and wilful sin
  (stumbling and falling in a pit, sick and dead,
  warm water and a furnace); why God does not drag
  us to good by force; God is not the cause of sin
  (all he gave is good and measured); what sin
  harms in body and in soul; why man sins (Satan
  paints evil as good; the fish and the hook); no
  repentance after death; prayers for the dead
  help only the penitent.
- ԽԸ (line 761): sins II, Ex 34:7 "visiting the
  sins of the fathers to the third and fourth
  generation" (six readings: seven ages, four
  births, four centuries before Canaan, four
  ways of sinning, four ages of man); why God
  punishes; good works of unbelievers and mortal
  sinners (dead, yet useful: eight reasons); four
  signs of being in God's love; quantity and
  quality of sin; the priest owes seven times more
  good, the bishop eight, the catholicos nine, the
  vardapet five honours more.
- ԽԹ (line 861): sins III, Jas 1:15 «Ցանկութիւն
  յղացեալ՝ զմեղս ծնանի». Desire as the serpent
  (fourteen likenesses); desire and pleasure,
  passion and defilement, sin and lawlessness;
  sin, death and "unto death"; sins of the four
  humours (Gregory of Nyssa); good shared is good,
  evil shared is evil; "you number my steps and
  seal my sins in a bag" (Job 14:16–17).
- Ծ (line 947, "from another, and right"):
  original sin, Ps 50:7. Original, mortal and
  venial sin and how they differ (one, common,
  equal, unwilled, of nature not person; the
  Virgin cleansed at her ensoulment; only Christ
  free of it); the four wounds it leaves (desire:
  the hydrus and the crocodile; ignorance; anger;
  malice). Goes on in part 7.

## Part 7 · ԳԼՈՒԽ ԾԱ-ԾԵ and ԾԶ-Կ (sermons 51–60)

- ԾԱ (line 5): mortal sin. Objections (the soul is
  immortal; sinners still act well); four marks:
  it destroys life (love of God as the heart's
  warmth), takes away the power to rise (one can
  throw oneself into a fire, not climb out),
  leaves the way (Alpha and Omega; the narrow and
  the broad way) and binds to Gehenna; why a short
  pleasure earns endless pain (the offended
  person's rank: a soldier, a king, God); good
  works done in mortal sin are not remembered.
- ԾԲ (line 54): venial sin, known by event, cause
  and nature; wood, hay and reed; man cannot live
  without it (1 John 1:8), and it is cleansed by
  general confession, beating the breast, the
  sign of the cross, the Trisagion, the Lord's
  Prayer. Four harms of all sin: death and the
  strife of the elements, a low place (the eye set
  high, the rich man buried in hell), endless
  pain, darkened sight.
- ԾԳ (line 116): sinful thoughts, Wis 1:9. Ten
  reasons to guard the mind (the root before the
  shoot; the charioteer; eight thoughts as arrows;
  the mind as lamp, mirror, judge, spring), then
  ten from Scripture (adultery in the heart; Job's
  daily sacrifices; the tray offered to a king;
  the Spirit as watchman over word, anger and
  desire; whitewashed tombs); the double trial of
  thoughts, by God's word and in confession.
- ԾԴ (line 208): the tongue, Prov 18:21 «Մահ եւ
  կեանք ի ձեռն լեզուի». Why the tongue slips (quick,
  shameless, walled in the mouth); the fear of God
  as bridle and reins; ten goods of the tongue
  (peace, prayer, praise, teaching, intercession)
  and ten evils: lying, false witness (six rules
  for a witness), heresy and apostasy (the
  apostate is better: four reasons), false oaths,
  idle talk and betrayal, slander and gossip,
  buffoonery, anger, sorcery, cursing (no
  communion and no blessed earth for those who
  curse).
- ԾԵ (line 354, "from another"): the tongue, Ps
  33:14. Ten reasons to keep it (the gift of
  speech; the mouth receives Christ's body; the
  uncovered vessel and the flies; bridle and
  rudder, Jas 3; fire of Pentecost against the fire
  of the tongue; speech shows one's country);
  Anthony's disciples "with no door"; Secundus the
  philosopher and his mother; six rules for the
  preacher (fit the hearers, plain words, the
  right time, measured anger, tears, do first
  what you preach).
- ԾԶ (line 444; group ԳԼՈՒԽ ԾԶ-Կ starts): the evil
  tongue, Ps 33:14 again. Hatred, blasphemy (worse
  than the Jews' and the idolaters'; the son who
  would not shoot at his father's body), anger and
  slander announced; blasphemy of the heart and of
  the tongue.
- ԾԷ (line 512, "from another"): slander, Jas
  4:11. Spiritual theft worse than bodily; the
  slanderer like eight animals (dog, pig, snake,
  bear, an evil brood, the dung beetle, Satan's
  "priests" with the backgammon board and the dice
  numbered against the Faith, Hanun who shaved
  David's men); slandering a leader (Miriam, Ham,
  Uzzah, David and Saul's robe); the listener sins
  too (six reasons); six ways of slander.
- ԾԸ (line 656): anger, Jas 3:6. Man as a city
  (senses as gates and windows, the mouth a double
  door); ten harms of anger; anger and wrath
  compared; ten goods of a gentle tongue (the
  peacemaker; a soft answer; Korah and Moses;
  Zedekiah, Nabal and Abigail).
- ԾԹ (line 796): patience, Prov 20:22. Four kinds
  of revenge and four harms of taking it; why
  patience is above the other virtues; ten fruits
  of patience; patience and continence compared.
- Կ (line 844): laughter, Luke 6:25. Laughter as
  an accident, not the essence (David the
  Invincible, eight proofs; Trophonius' cave);
  from the breath, muscles and sinews; do animals
  laugh; ten causes of laughter, ten harms, ten
  punishments; Christ never laughed but wept; the
  seven evils contained in "woe".

## Part 8 · ԳԼՈՒԽ ԿԱ-ԿԵ and ԿԶ-Հ (sermons 61–70)

- ԿԱ (line 5): pride and humility, Prov 3:34
  «Տէր ամբարտաւանաց հակառակ կայ». Satan's fall
  and Adam's; Korah burnt, Dathan swallowed
  (priesthood heavenly, rule earthly); ten reasons
  God forgives all sinners but the proud; four
  words: ամբարհաւաճ, հպարտ, ամբարտաւան, սնափառ;
  natural, contemplative and practical humility;
  ten goods of humility (the valley gathers the
  rain, the bough with fruit hangs low, the bush
  of Moses).
- ԿԲ (line 113): envy, Ps 36:1 «Մի նախանձիր ընդ
  չարս». Seven deadly sins, pride and envy the
  devil's own; good and evil envy; five marks of
  envy (it eats the envier first; it is toward
  equals and betters; all toil is for envy; root
  of all crimes; "eats his own arm": Cain,
  Absalom); the envier like a silent dog, fire
  under straw, a dying man; ten ways envy is worse
  than anger (the man who asked to lose one eye so
  his enemy lost two); չարակնութիւն, նախանձ,
  մախանք (Saul and David); "better one handful
  with quiet".
- ԿԳ (line 261): greed, Prov 27:20 «Դժոխք եւ
  կորուստ ոչ յագի». Five senses, four elements;
  eye and ear never full; greed of heart and of
  belly compared; three degrees (want, greed,
  plunder); the greedy poor and the greedy rich
  (dropsy, a holed jar, fire, a hungry wolf); two
  causes (lost dominion of Adam; natural need,
  which is good: six reasons); measure, time and
  command make an act sin or justice (Hosea,
  Elijah, Phinehas; Saul's and Uzziah's
  offerings). Breaks off mid-sentence.
- ԿԴ (line 371): love of money, Eccl 5:9. Plato's
  three parts of the soul; silver neither food nor
  clothing; greed as idolatry in ten ways; the
  miser cannot sleep (Judith and Holofernes);
  riches lost or losing their owner
  (Sennacherib, Belshazzar); left to strangers;
  the miser, the twice robbed, the hoarder (Nabal,
  Ahab and Jezebel, Judas without a grave); the
  miser and the stillborn child (six likenesses);
  the rich man and Lazarus.
- ԿԵ (line 492, "from another"): gluttony, Phil
  3:19 and Luke 21:34. Against nature, the
  brother and God (the belly as god, the kitchen
  for a temple); six harms like six diseases, with
  the physicians' remedies read spiritually
  (bleeding and wormwood: Christ's blood and gall;
  the elephants shown mulberry juice in
  Maccabees; "dog's stomach"); poverty and
  sickness; eating and drinking.
- ԿԶ (line 562; group ԳԼՈՒԽ ԿԶ-Հ starts):
  drunkenness, Eph 5:18. Four drunkennesses (of
  wisdom, of God's mercy, of the joy of the
  kingdom, of wine); Noah and Lot; worst in
  clergy, bishops and kings; Evagrius: no wine for
  monks, measure for lay people; wine changes and
  stirs; four may drink (the poor, mourners, the
  sick, the old). Then (line 624) on prodigality,
  opposed to liberality in four ways; worse in
  priests (Chrysostom: feed the poor rather than
  gild stones).
- ԿԷ (line 650): Satan's snares and fornication,
  Prov 30:15 "the leech has three daughters".
  Why Moses was silent about Satan; Satan named
  lion, dog, bull, adder, leech (ten likenesses);
  the three daughters: grave, love of women,
  Tartarus; why "daughters"; Adam ate for love of
  Eve; the flood, Dinah, Baal-peor, Gibeah,
  Samson, David, Solomon, John the Baptist; earth
  never full of water, fire never says enough:
  good and evil knowledge, good and evil love.
- ԿԸ (line 782): the harms of harlots (Proverbs):
  ten harms, from the look to the fire; God sees
  through distance, house, dark and body. Then
  (line 838) on fornication: ten reasons God told
  Hosea to take a harlot; harlotry and adultery
  compared; why the holy is not defiled by the
  unclean.
- ԿԹ (line 879): the yoke of the law, Hos 10:11
  "Ephraim is a trained heifer" (ten marks); "give
  them a miscarrying womb" (Hos 9:14). Then short
  pieces: why the prophets threatened (line 913);
  Amos 3:12, two legs and a piece of an ear (line
  928); Habakkuk 2:14 and 1:5, the knowledge and
  glory of God and "behold, you scoffers" (line
  950).
- Հ (line 1010): idolatry, Hos 13:4. Ten reasons
  not to worship creatures; how priests urged
  human sacrifice; why idolatry is the worst sin;
  its beginnings (a father's image of a dead son),
  causes (demons, sorcerers like Aramazd, Kronos,
  Aphrodite; kings; the possessed) and supports;
  the meaning of կուռք; six materials and ten
  degrees; holy images are not idols, and God
  asks no soul of the painter (the cherubim, the
  image on the cloth).

## Part 9 · ԳԼՈՒԽ ՀԱ-ՀԵ (sermons 71–75)

Only one chapter group; the file is 669 lines.

- ՀԱ (line 5): untimely death, Wis 1:13 «Աստուած
  զմահ ոչ արար». The commandment between life and
  death; we sin by turning our face from God;
  heaven and earth as witnesses (Moses); why the
  righteous die with the wicked (Abraham's ten
  righteous; the threshing sledge cleans the wheat
  and breaks the straw); three kinds of untimely
  death: weeding, fruit-picking, harvest; against
  those who think the plague is caught (why flee,
  and "flee and hide" read as fleeing sin; Lot,
  Noah, the blood on the doors).
- ՀԲ (line 116): the evil day, Prov 11:4 «Ոչ
  օգնեսցեն ինչք յաւուր բարկութեան». Three evil
  days: this life, death, judgement; the mind
  chooses good from evil (sin dressed as good: tin
  over copper, the hook, the harlot's honey);
  evils of trial, of snares (David and Absalom,
  Bathsheba) and of punishment (sword and bow, Ps
  7); God warns from afar, then near, then on the
  body; the day of death (the thief at four
  watches; why we do not know it; the pitiless
  caller); the day of judgement (no advocate,
  the saints and angels turned accusers).
- ՀԳ (line 267): affliction, Ps 119:1. Ten
  afflictions of our nature (needs, excess,
  illness, beasts, people, demons, the elements,
  service of God, death, the torments); why God
  allows them (Job, Paul, Hezekiah, Lazarus, the
  man born blind, the martyrs); whether the Old
  Law punished only here; why Israel suffered in
  Egypt and the apostles were killed; five gains
  (Chrysostom: the sledge, the file, the fire) and
  five harms of affliction (among the Armenians).
- ՀԴ (line 352): chastisement, Joel 2:15 «Փող
  հարէք ի Սիօն». Rebuke for friends, vengeance
  for enemies; Joel's six counsels: sound the
  trumpet openly, gather every age, fast (the
  daily and the set fasts), pray, weep (tears as
  hot water, alms as soap; the child who cries
  for the breast), "spare your people"; four
  examples: Nineveh, David's census and the
  plague (Ornan's threshing floor, the third to
  the sixth hour), Hezekiah and Rabshakeh (and
  Judith, Gog and Magog under Zerubbabel), God
  merciful, compassionate and long-suffering (the
  sinful woman and the two debtors). Ends with a
  line announcing the next sermon (line 575).
- ՀԵ (line 577): repentance, Matt 3:2. Can a man
  be healed by repentance (Gregory of Nyssa: two
  gifts, repentance and resurrection); not one sin
  while keeping the others; hating, confessing,
  doing the opposite; ten kinds of repentance, one
  accepted; ten chains of Satan that keep us from
  confession; ten reasons to repent at once (fire
  in the house, the open prison, dung for gold,
  the wise virgins); five ways: confession,
  prayer, humility, alms, forgiving debts.

## Part 10 · ԳԼՈՒԽ ՀԶ-Ձ (sermons 76–80)

One chapter group, 823 lines. The Digilib text has
two stray pieces from elsewhere inside sermon ՀԸ
(see "Notes on the text").

- ՀԶ (line 5): repentance again, Matt 3:2. God
  willed it in word and deed (Enoch, Manasseh,
  David, the publican, the harlot, the thief,
  Peter); images of repentance: the waning and
  waxing moon, the new tablets, Moses' rod and
  hand, Aaron's rod, the eagle renewed, the bear
  that drinks before sleep, the snake's skin,
  trees and the earth in spring; animals and
  evergreens as images of steady virtue;
  repentance as a second font; "if the spirit of
  the ruler rises against you" (Eccl 10:4):
  against despair, keep both your sins and
  Christ's grace in mind.
- ՀԷ (line 151): remorse, Ps 118:163 «Զմեղս
  ատեցի եւ անարգեցի». Willing and unwilling sin;
  remorse, conscience and the "complaining" part;
  "where sin abounded"; the sinful woman in
  Simon's house (three ways Christ comes to a
  house; the two debtors; six lessons); six
  causes of remorse; where sins are forgiven: in
  remorse (God), in confession (the soul, the
  priest's loosing), in penance (the punishment);
  the unjust steward; David and Nathan.
- ՀԸ (line 269): confession, Jas 5:16. Why to a
  priest (ten reasons: he binds and looses,
  "priest" means atoner, the angel of the Lord,
  judge of clean and unclean); ten mysteries of
  confession (the thief who flees when you cry
  out, the beast's mouth, the wound shown to the
  physician, the pit); ten gains; its power in
  the Law (the thief's fifth, the hand on the
  victim, the leper); the sinful woman's three
  parts of repentance. After the doxology (line
  378) two stray pieces follow: lines 380–420 on
  greed (Adam, Cain, the flood, Achan, Saul,
  Ahab, Gehazi, Ananias, Judas), and lines
  422–510 on the creation of woman from Adam's
  rib and on marriage (why the rib, the left
  side, the rite at the church door, "one
  flesh").
- ՀԹ (line 512): confession again, Jas 5:16.
  Gold refined in the furnace; confession and
  penance as a second cleansing (the mirror,
  oil and emery); ten likenesses of sin and
  rust; the dog and its vomit; baptism and
  confession compared in ten ways; good and evil
  shame (Joseph and Susanna, Achan and Gehazi);
  why penance after confession (six reasons);
  against money for confession.
- Ձ (line 645, "from another"): confession, 1 John
  1:9. The world's court and God's (Achan);
  twelve things a full confession needs (the
  bloodletter and the lancet, the hundred holes
  in a ship, the widow who hid her sin and the
  two dragons, the beggar who shows his wound,
  the seal of confession); why not to delay
  (fire, the open prison, the money-changer, the
  bow of God; not till sickness: myrrh that flows
  of itself; not till the last week of Lent);
  Ezekiel 5 read as confession. Ends with a line
  announcing sermons on prayer, fasting and alms.

## Part 11 · ԳԼՈՒԽ ՁԱ-ՁԵ, ՁԶ-Ղ and ՂԱ-ՂԵ (sermons 81–95)

Three chapter groups, 1308 lines: a run of sermons
on prayer, then one on fasting.

- ՁԱ (line 5): prayer, 1 Tim 2:1. Why the good
  works are three (fasting, prayer, alms: six
  reasons); twelve reasons prayer is above the
  others (աղ "salt" in աղօթք); prayer, petition,
  supplication, thanksgiving told apart four
  ways; fruitful and fruitless prayer (the
  hypocrite, the impatient, the bold, the
  mocking); praying for others; seven marks of
  pleasing prayer, seven hindrances, ten gains.
- ՁԲ (line 153): "do not heap up empty phrases",
  Matt 6:7. How to pray at all hours; ten kinds
  of the heathen's "much speaking" (gods that are
  absent demons, cursing one's enemy: the
  prophets cursed Satan and sin, not men); why God
  gives bodily things (eight reasons) and why he
  often does not; ten marks of pleasing prayer
  and the gifts that go with it; ten gains; prayer
  as the highest of the acquired virtues.
- ՁԳ (line 320): "my prayer was pure", Job 16:17.
  Purity of heart, tongue and hands; prayer to
  God as king, lord, judge and friend; four sides
  of pleasing prayer (who prays, who receives,
  what is asked, the helpers); ten spurs and ten
  hindrances; prayer as a messenger (Rabshakeh's
  foolish envoy); gains of silent prayer.
- ՁԴ (line 410): the order of the hours, Ps
  50:17. Seven hours in the Old Law, nine in the
  New (twelve with the three private ones); why
  at night and why midnight begins the day; a
  long reading of the night, morning, noon and
  evening offices, hymn by hymn, with the events
  of each hour (third, sixth, ninth). Lines
  414–417 are a garbled repeat of the opening.
- ՁԵ (line 602): Song 6:7 "seven concubines and
  nine brides": seven hours of the Law, nine of
  the Church (nine reasons); three hours for lay
  people; common and private prayer.
- ՁԶ (line 720, group ԳԼՈՒԽ ՁԶ-Ղ starts): the
  morning, Ps 62:7: ten reasons to pray at dawn
  (Adam made at that hour, Christ before
  Pilate, the morning of the resurrection).
- ՁԷ (line 759): the morning, Isa 26:9. Day and
  night as good and evil works, this life and the
  next, death and resurrection; ten examples of
  morning prayer (the angels' morning and evening
  knowledge, Adam, the Exodus, the manna, the
  cock).
- ՁԸ (line 846): the noon hour, Ps 54:18: ten
  reasons (the noonday demon, the sun at its
  height, Adam's fall and Christ's gall at the
  sixth hour).
- ՁԹ (line 888): grace at table, Ps 144:15. Why
  we bless food before and after; spiritual food
  and drink; breaking bread crosswise; blessing
  the wine cup (Evagrius); the cupbearer stands.
- Ղ (line 951): the evening, Ps 54:18: ten
  reasons; six ways of prayer; why prayers seem
  unheard (twelve reasons) and what a request
  needs.
- ՂԱ (line 1015, group ԳԼՈՒԽ ՂԱ-ՂԵ starts):
  prayer aloud, Ps 141:2: fifteen reasons (the
  living harp, demons fleeing loud praise).
- ՂԲ (line 1043): prayer aloud again: fourteen
  reasons (the drink offerings of Num 15, the
  walls of Jericho); four turns: the bodiless
  into the body, the high into the low, the far
  into the near, the hard into the easy.
- ՂԳ (line 1086): "justice is better than the
  blood of sacrifice", Prov 21:3. Prayer as the
  true, speaking sacrifice; five reasons the
  offerings of the wicked are refused; will and
  time turn good into evil and evil into good.
- ՂԴ (line 1144): joy and sorrow, Phil 4:4. Four
  sorrows, two only apparent; shame and sorrow
  told apart; the Lord's joy and the world's;
  Christ's sorrow over sinners and joy at good
  works; angels rejoice, demons grieve. Line 1211
  closes the sermons on prayer.
- ՂԵ (line 1214): fasting, Zech 8:19 "the fast of
  the fourth, fifth, seventh and tenth". Five
  causes of sickness and health in body and soul;
  four fasts not accepted (forced, for health,
  for money, for show); the four, five, seven and
  ten read as the heart's evils, the senses, the
  seven deadly sins and the Ten Commandments;
  three gains (healing, victory over the flesh,
  a lifted mind). Short, "for much was said in
  the first volume"; ends announcing alms.

## Part 12 · ԳԼՈՒԽ ՂԶ-Ճ and ՃԱ-ՃԵ (sermons 96–105)

Two chapter groups, 1247 lines: five sermons on
the poor and on alms, then five on the church
(the building, its consecration and door, its
people).

- ՂԶ (line 5): the poor, Ps 40:1 "blessed is he
  who considers the poor". Seven ranks of the
  poor like the seven ranks of priests (the poor
  and the fallen rich, orphan and widow, the sick,
  prisoners and captives, strangers, the hungry,
  the dead); why the poor are priests "in power";
  the gleanings left in field and vineyard; four
  reasons to care for animals; alms to all,
  Christian or not; ransoming captives and burying
  the dead above all.
- ՂԷ (line 101): Eccl 11:2 "give a portion to
  seven, and also to eight". God asks a share of
  all he gave (three reasons); what we give him
  is for our own good (the fire and the light);
  four praises of the number seven (rest, the
  "virgin" number, body and soul, Israel's
  feasts); seven and eight as this life and the
  next; sow morning and evening: four kinds of
  men in youth and old age. Breaks off in the
  middle of a sentence (line 183).
- ՂԸ (line 185): Prov 15:27 "by alms and faith
  sins are cleansed". Nature, goodness, gratitude
  and law move us to alms; ten gains of alms and
  ten harms of mercilessness, all from Proverbs
  (the lender to God, mocking the poor: Ham,
  Michal, the boys and Elisha; ransoming the
  condemned as the new law of love).
- ՂԹ (line 360): Luke 6:36 "be merciful". God's
  common and special care: six gifts to the good,
  six "busynesses" to the wicked; why the poor
  exist (the rich are saved through them); alms
  from ill-gotten wealth; to whom first (the just,
  Christians, priests, captives, the dead); alms
  as the second gate of the kingdom and above the
  other virtues (ten reasons; the lamps of the
  virgins; the Last Judgement).
- Ճ (line 478): Prov 27:23 "know the state of
  your flocks". The ranks of the poor as flocks
  (ten likenesses: rams and oxen as priests and
  teachers, clean and unclean beasts); excuses
  answered (the lord who does not work, the poor
  man: spiritual alms); the six works of mercy of
  Matt 25; the seven parts of the blessing on the
  just and six of the sentence on the wicked.
- ՃԱ (line 626, group ԳԼՈՒԽ ՃԱ-ՃԵ starts at
  624): on
  laying the foundations and consecrating a
  church: the stones, the psalms and responses of
  the rite read as the Old Testament, the
  Incarnation and the heavenly city. No verse.
- ՃԲ (line 687): the church, Ps 45:4 "the Most
  High made holy his dwelling". God's dwellings
  for each creature; the tabernacle of Moses (why
  built: ten reasons; ten curtains; four colours
  as elements and virtues; three parts); why God
  is worshipped with bodily things too; why a
  church is blessed (against the Manichaeans and
  those who reject blessings), no water in the
  chalice, re-consecration of a defiled church;
  the hewn stone with six faces.
- ՃԳ (line 858): the new door of a church, Ps
  117:20 "this is the gate of the Lord". Ten
  "doors" (justice, baptism, holy orders, faith
  hope love, penance, fear of God, humility,
  wisdom, Christ, the church door); the senses as
  doors (six likenesses); why a door is blessed
  and anointed in five places (the Passover
  blood).
- ՃԴ (line 949): the people of the church, Song
  1:5 "I am black and beautiful". The church as
  bride (six reasons); the verse read of Adam and
  Eve (the sun that "looked askance" as Satan:
  ten reasons; "my mother's sons" as the demons;
  the vineyard not kept as Eden), of Israel, of
  Christians and of the soul (the face's four
  colours; the senses as vineyards).
- ՃԵ (line 1095): Rev 12:1 "a woman clothed with
  the sun". The woman as the Virgin, the church
  (building, people, the saints in heaven) and
  the earth; the moon as faith and baptism; five
  wonders of birth from the font; three kinds of
  "parents" in the church; the dragon, the souls
  of the dead fought over (Michael and Moses'
  body), the Antichrist's three and a half years;
  the male child as the risen Christ.

## Part 13 · ԳԼՈՒԽ ՃԶ-ՃԺ and ՃԺԱ-ՃԺԵ (sermons 106–115)

Two chapter groups, 1139 lines: five sermons on
the woman of Revelation 17, on virgins and on
Saint Gregory the Illuminator, then five on
rulers, on the rich and the poor, and on the
demons.

- ՃԶ (line 5): Rev 17:3 "a woman sitting on a
  scarlet beast". The beast as Satan, its seven
  heads the seven deadly sins, its ten horns the
  broken commandments; the woman read as the
  harlot (against adorned women in church; the
  three unclean spirits like frogs, five
  likenesses), as the city, as the heretics (six
  kinds of fornication and of virginity; eight
  causes of heresy), as this bodily life and as
  "new Rome"; the ten kings in three lists; the
  Antichrist.
- ՃԷ (line 156): Prov 31:29 "many daughters have
  done worthily". The six kinds of virginity
  again (the tongue: measure, wisdom and order in
  speech); ten reasons why the soul is the bride
  of Christ; the Armenian virgin saints
  (Hripsime, Gayane, Sandukht); true and false
  beauty; the godly wife; husband and wife on one
  road (four kinds of couples); the faithful
  servant.
- ՃԸ (line 309): John 3:6 "that which is born of
  the flesh is flesh". Bodily and spiritual
  offspring compared (ten points); ten miseries
  of marriage (widowhood, death in childbirth);
  the greatness of virginity (incorruption, the
  Father, the Virgin, the angels).
- ՃԹ (line 387, no verse): five gains of
  virginity: it leads back to the first life of
  paradise (ten steps of the fall, climbed back in
  reverse), is like the resurrection, is the art
  of the divine life (the lost coin), purity of
  heart (Elijah and John the Baptist), freedom
  from cares; three kinds of virginity; short
  rules for virgins, widows and the ears.
- ՃԺ (line 526): Gregory the Illuminator, Ps 87:7
  "they laid me in the lowest pit". Gregory as a
  new Adam (eight contrasts, all on the serpent);
  four questions: why the pit (ten reasons), why
  serpents (eight), why Trdat became a boar (ten),
  why the name Grigor (ten: the bird that called
  "gurgur", the six letters, "watchful"); a
  closing prayer to Gregory for the Armenians in
  servitude.
- ՃԺԱ (line 641, group ԳԼՈՒԽ ՃԺԱ-ՃԺԵ starts at
  639): rulers, Prov 11:14 "where there is no
  guidance, they fall like leaves". The ruler as
  the reason, head, eye, tongue and heart of the
  land, spiritual and bodily rule; the Armenians
  without princes; counsel (the Roman senate,
  Saul and David) and just judgement (why the
  Ishmaelites' rule grows); four kinds of wisdom
  in war.
- ՃԺԲ (line 753): Luke 16:19, the rich man.
  God's greatness and man's (seven differences);
  ten reasons why wealth is good; what spoils it
  (unjust gain, greed, waste) and what spoils
  poverty; four gifts like a sword (wisdom,
  beauty, power, wealth); four reasons God gives
  wealth and four he gives poverty.
- ՃԺԳ (line 843): 1 Sam 2:7 "the Lord makes poor
  and makes rich". Good wealth (three ways);
  four reasons God gives it; ten gains of wealth
  and ten miseries of poverty, all from Proverbs
  and Ecclesiastes; ten spiritual gains of
  poverty.
- ՃԺԴ (line 926): Prov 30:7–8 "remove far from me
  vanity and lies". God's grace and the demons'
  deceit; a thousand at the left and ten
  thousand at the right (Ps 90:7): the demons'
  war from both sides; war in three places (this
  life, the stations after death, the judgement:
  Egypt, the desert and Canaan); what "vain" and
  "false" mean; right and left glory.
- ՃԺԵ (line 1028): Prov 30:8 "give me neither
  poverty nor riches". Good, evil and middle
  wealth and poverty; the rich man's grave; good
  and bad bodily wealth and poverty; food and
  clothing as the measure; God keeps the
  Armenians neither rich nor very poor.

## Part 14 · ԳԼՈՒԽ ՃԺԶ-ՃԻ (sermons 116–120)

One chapter group, 735 lines: on church leaders,
on teachers and counsel, and two on the young.

- ՃԺԶ (line 5): patriarchs and leaders, Luke
  12:42 "who is the faithful and wise steward".
  The ranks of being (elements, plants, animals,
  man, angels); the nine choirs in three
  hierarchies as stewards of one another; Adam
  the steward of paradise, then prophets,
  apostles and teachers of the church; four
  senses of "faithful"; the shepherd's work
  (heal, feed, drive off heretic wolves; heresy
  like idolatry and unforgivable, the harlot of
  Proverbs); the two comings of the Lord (death,
  resurrection); "cut him asunder" (three ways);
  "take his garment, he was surety for a
  stranger"; four reasons a priest's sin weighs
  more; the priest's due is holy (six reasons;
  the high priest's plate, mitre, vestments and
  the hood); how to gather and spend it.
- ՃԺԷ (line 233): teachers and counsel, Jas
  1:23 "like a man beholding his face in a
  glass". Needful and pleasant things; the mind
  of the teacher like a mirror (ten points);
  four kinds of teachers (say/do) and of
  hearers; "judge not" and rebuke (four rules:
  rank, the beam, love, the wilful); silence,
  gentleness or sternness; Eli; four reasons
  rulers are not rebuked (flattery, glory, fear,
  greed); Ezekiel's watchman.
- ՃԺԸ (line 381): counsel and obedience, Prov
  25:11 "apples of gold in sardius". The inner
  and outer ear; the sower's seed (birds, sun,
  trampling, water); four fruits of good works;
  the teacher as physician, two kinds of
  patients; sin and sin unto death (without
  repentance); ten reasons wise words are like
  gold and sardius.
- ՃԺԹ (line 486): the young, Ps 118:9
  "wherewith shall a young man cleanse his way".
  The four things past finding out (Prov 30:19);
  why youth is unsteady; four ways and ten
  reasons to keep God's word in the heart (staff,
  tutor, memory, light, snares, order of soul
  and body, healing, hope, rest, fearlessness);
  long life and peace promised to the obedient
  (Hezekiah's fifteen years).
- ՃԻ (line 587): disciplining children, Prov
  13:24 "he that spareth the rod hateth his
  son". The soul as a blank tablet; what parents
  owe in body (four) and in spirit (faith, good
  works, a trade); ten reasons for the rod
  (willow, wax, hides, carpenter, ploughing,
  weeding); guard the tongue, hands and body;
  four reasons to obey a father; obedience as
  the tree of life; sons by creation and by
  grace, three inheritances; God's chastening
  as a sign of love (Job, Abraham, Jacob).

## Part 15 · ԳԼՈՒԽ ՃԻԱ-ՃԻԵ (sermons 121–125)

One chapter group, 771 lines: on judges, on the
apostles and the disciples, on Bartholomew, and
on the ark of the covenant.

- ՃԻԱ (line 5): judges of the world, Isa 1:17
  "judge the fatherless, plead for the widow".
  The judge as a craftsman whose matter is men's
  deeds; four things that bend judgement
  (ignorance, bribes, fear, partiality) and four
  a judge needs; no oath for thieves; who may
  swear and how a false accuser shows; why
  judges sit high (six reasons; the scales:
  pan, beam, palm); witnesses (sight, not
  hearsay; the blind and the deaf); six harms of
  bribes, good and bad gifts, Habakkuk; why
  small crimes are punished in the limb that
  did them; sowing and reaping; God's
  punishment and the judges' compared.
- ՃԻԲ (line 162): the feast of Peter and Paul
  and the twelve apostles, Mark 6:7. Twenty
  reasons for the number twelve (the ranks of
  angels, the zodiac, months and hours, winds,
  patriarchs, the springs of Elim, the twelve
  spies, the stones of the breastplate and of
  the Jordan, Solomon's oxen and lions, our
  twelve members, the woman crowned with twelve
  stars, the twelve gates of pearl, the tree of
  life); the twelve foundation stones, each
  given to an apostle "after Saint Vardan"
  (jasper Peter, sapphire Paul, ... amethyst
  Matthias).
- (line 315): a stray passage, starting in the
  middle of a sentence, on Solomon's counsels
  (Eccl 11:1 "cast thy bread upon the waters";
  build a house anew in heaven) and sixteen
  goods of almsgiving, with its own doxology;
  it stands before the heading of ՃԻԳ.
- ՃԻԳ (line 375): the seventy-two disciples,
  Luke 10:1. Ten types of seventy (the tower of
  Babel and seventy tongues, Jacob's seventy
  souls, the seventy palms of Elim, Moses'
  seventy elders, seventy years of life and of
  the Babylonian captivity, "seventy times
  seven", Lamech, Daniel's weeks, the seventy-two
  translators); why the disciples were sent
  (the Pharisees' charge of magic; the boy the
  disciples could not heal); Noah's dove.
- ՃԻԴ (line 457): Saint Bartholomew, Matt 10:16
  "wise as serpents and harmless as doves".
  Ten points of the serpent's wisdom and ten of
  the dove's simplicity; three garments (sin,
  possessions, the body); ten reasons why
  Bartholomew was stripped of his skin (Joseph
  and Potiphar's wife, the beaver, the
  wrestler, David without Saul's armour, the
  sacrifice, Noah's wine, Elijah's mantle,
  Elisha's flour, Joseph's new robe, the snake
  shedding its skin in a narrow cleft, the
  pearl of great price).
- ՃԻԵ (line 598): the ark of the covenant, Ex
  37:1 (no reference line). Why the law was
  given in the desert and on stone; six
  questions: the ark as the angels (its
  measures), the Mother of God, Christ, the
  cross, the Church; why the ark went before
  and the rock after; why the ark was taken
  (Dagon, the mice); why Uzzah died; why the
  feast is kept now (after Pentecost, before
  Vardavar); the fast of Navakatik and meat.

## Part 16 · ԳԼՈՒԽ ՃԻԶ-ՃԼ (sermons 126–130)

One chapter group, 1,056 lines: three sermons
for Vardavar (the Transfiguration), one on gifts
to God, and one on the Dormition of the Mother
of God. One `։` had no space after it.

- ՃԻԶ (line 5): for the day of Vardavar, on the
  blessing of salt and on gifts and offerings,
  Prov 3:9 "honour the Lord with thy
  substance". Glory (with the mind) and honour
  (with the body and goods); alms to the poor
  and gifts to God compared in eight ways
  (Abel and Cain, Jacob's tithe, Malachi on
  robbing God); gifts go to the church and the
  priests; "thy own, just, labour"; four cases
  of a worthy or unworthy giver and gift (the
  martyrs, Judas); ten proofs that goods grow
  when given (the manna, the widow of
  Zarephath, the loaves, the Dalmatians who
  tithe and the Armenians who do not, the
  widow's oil, a spring); the first fruits
  taken to the monasteries in autumn.
- ՃԻԷ (line 127): Vardavar, Matt 17:1, in ten
  heads: six days or eight (Matthew and Luke);
  why three disciples; why Moses and Elijah;
  how the disciples knew them; why He was
  transfigured; "it is good for us to be
  here"; the three tabernacles; the cloud; why
  they fell at the voice; why the feast is
  called Vardavar (ten likenesses of the rose);
  why it is kept after Easter though it came
  forty days before the Cross; the glory of the
  saints to come.
- ՃԻԸ (line 294): Vardavar again, the same
  verse, in ten questions: the six and eight
  days and the ages of the world; the three
  disciples as the three highest ranks of
  angels; which mountain (Tabor, not Sion,
  Sinai or Eden); the four gifts of the risen
  body; ten reasons for Moses and Elijah; what
  they said (Elijah pleading for the angels and
  the living, Moses for the dead, the
  patriarchs and John the Baptist); Peter's
  answer; the Father's words in seven parts;
  why "tell no man"; forty or forty-five days
  to the resurrection.
- ՃԻԹ (line 550): the Transfiguration, Matt
  16:28 "some standing here shall not taste of
  death". Why promised first; why on a
  mountain; a real change, not in appearance;
  ten reasons for Moses and Elijah, how they
  were known; their witness; the types of the
  Cross (the tree of life, Isaac's ram, Jacob's
  ladder, the Passover lamb, Noah's ark, Moses'
  rod, the tabernacle, the brazen serpent); the
  cloud; the Father's voice; why "tell no man";
  the three fifty-day fasts; why Jacob and
  Cyril left the feast out of the lectionary;
  the name read as վարդ, արդ աւար ("now
  booty") and վարդապետ; the pagan feast of
  Aphrodite and the rose.
- ՃԼ (line 814): the Dormition (Փոխումն) of the
  Mother of God, Prov 31:29 (given as «Սաղ.»).
  Her life (Joachim and Anna, the temple at
  three, Joseph at fourteen, sixty years in
  all); her plea at the Ascension; the Jews'
  attacks; Gabriel with the palm (բրաբիոն);
  her words on the two angels at death and
  the places of the souls; the apostles
  brought on clouds; the image John painted on
  cypress wood, blessed by her; her death and
  burial in Gethsemane, the priest Sophonias;
  Bartholomew late, the empty tomb, the image
  taken to Persia and Armenia. Three
  questions: body and soul taken up together
  (six reasons); one, three or nine days of
  the feast; why it is kept on a Sunday (five
  reasons). A closing prayer to the Virgin.

## Part 17 · ԳԼՈՒԽ ՃԼԱ-ՃԼԵ (sermons 131–135)

One chapter group, 914 lines: five sermons on
the Mother of God (three headed «Յայլմէ
քարոզ», "from another", two «Նորին»). No `։`
lacked a space after it.

- ՃԼԱ (line 5): Prov 31:14, "she is like the
  merchants' ships". The Virgin as the rainbow
  (five reasons: seen in cloud, not in drought;
  three colours; the sign of peace with Noah;
  the bow turned up, the string toward us); then
  as a ship in ten reasons: a merchant ship, not
  a warship; shut below, open above (Noah's
  ark); sails on bitter water, not sweet; the
  dragon that hunts the sail; Solomon's ships of
  Tarshish with gold, silver, ivory, peacocks
  and apes; dry light wood, a mast and a sail;
  six perils of the sea; four anchors (Paul's
  ship); the mast of humility and the siren
  (a sea beast, woman above, eagle's claws
  below); the castle in the stern, the
  pilgrims' ship to Jerusalem, the small boat
  tied to the great one.
- ՃԼԲ (line 154): the Dormition and the
  Annunciation, Song 4:12 (given as «Մտի ի
  պարտէզ իմ»). The Virgin as Eden (the third
  day; above the flood); the king's garden in
  three parts; the lost thing sought where it
  was lost; five things a royal garden needs
  (a double wall, a sealed spring, herbs, sweet
  air, flowers: violet, rose, narcissus, lily);
  its three properties: birds (eight prophets
  who sang of her), fruits, mild air; the
  Virgin as the spring of gardens in three
  reasons; the silver cord and the golden bowl
  (Eccl 12:6).
- ՃԼԳ (line 344): the Dormition, Rev 12:1, the
  woman clothed with the sun. David bringing the
  ark; the queen's throne, footstool, robe and
  crown; six proofs she is in heaven body and
  soul (vapours, the Lord's honour to His mother,
  John, the measure, Eden, the cloth); twelve
  stars, twelve glories; Abimelech and the
  millstone; the fishermen's golden table and
  the seven sages; the Queen of the South. Then
  a long litany of her titles and a prayer
  (lines 424–516).
- ՃԼԴ (line 518): the Dormition, Song 4:12,
  "a garden enclosed, a spring sealed". Adam's
  twelve gifts, lost by Eve, given back by the
  Virgin; the Church above Adam and the angels
  (four ways each); the verse read six ways;
  the door of Ezekiel; the north and south winds
  (six works each); her life (the temple at
  three, Joseph at fourteen, sixty years), the
  rule of 36 and 60 prostrations a day, the
  burial in Gethsemane and the third day. A
  prayer for the world.
- ՃԼԵ (line 716): her Nativity (8 September),
  Luke 1:35, and Prov 11:30 "the tree of life".
  Ten reasons for the tree; her parents
  (Joachim of David's line, Anna daughter of
  the priest Matthan, her sisters Mary and
  Sovie); the story (Abiathar turns Joachim
  away, the angel, seven steps at six months,
  the temple at three, the rods and Joseph);
  the two cleansings by the Spirit (in the
  womb, and at fourteen), free of original sin
  from her ensoulment; why a daughter, better
  than sons (four reasons); four joys. A
  closing greeting with Gabriel.

## Part 18 · ԳԼՈՒԽ ՃԼԶ-ՃԽ and ՃԽԱ-ՃԽԵ (sermons 136–145)

Two chapter groups, 1,402 lines: five sermons on
the Holy Cross and the Church, four on the
martyrs and All Saints, one on the archangels.
No `։` lacked a space after it. Sermon ՃԽԴ is
headed «Յայլմէ քարոզ», "from another".

- ՃԼԶ (line 5): the Exaltation of the Cross,
  Prov 3:18, "a tree of life". Wisdom, power
  and immortality (the Trisagion); "as the
  Lord"; the four words of 1 Cor 1:30
  (wisdom, justice, salvation, holiness) from
  the power, matter, shape and use of the
  cross. Then the feast (lines 99–125): the
  lame boy, the Jews hide the cross,
  Patronike wife of Claudius, the relic
  passed to Hripsime and Gayane, the cross of
  Varag, Helena and Judas-Cyril, 14 September,
  Khachverats.
- ՃԼԷ (line 127): John 3:14. Moses' rod that
  became a snake, read ten ways; the bronze
  snake, ten ways; ten questions on the cross
  (why other materials, the four woods,
  blessing and anointing, worship of the
  matter, the blood stays on it, the wood or
  the shape at the Second Coming); ten proofs
  that the cross is incorruptible.
- ՃԼԸ (line 268): 1 Cor 1:18. The cross folly
  to unbelievers; strength shown through trial
  (the three youths, Jonah); the cross a sign
  of contradiction in four ways; why God
  became man (Satan's charge); "condemned sin
  in the flesh" five ways; "the likeness of
  sinful flesh" ten ways; six salvations; what
  "cross" means; ten reasons for four arms; a
  litany «Խաչն՝ ...» (lines 382–404).
- ՃԼԹ (line 408): on the Church, Zech 3:9, the
  stone with seven eyes. Zerubbabel as the
  Branch and his seven helpers; Christ the
  Branch, rising in ten ways; the stone three
  ways (Christ and the seven gifts, the seven
  sacraments, the fourteen articles of faith);
  the lampstand and two olive trees; Zech
  3:1–2, Joshua and Satan at his right hand
  (Sadayel), the double rebuke.
- ՃԽ (line 522): Gen 28:12, Jacob's ladder.
  The stone at Bethel as the stone cut without
  hands, the rock in the desert, Moses' stone
  against Amalek, Joshua's stone; the
  foundation of the earth, the Church and the
  faith (the hundredfold of the saints); the
  ladder as virtues, as the spheres, as the
  Cross; three descents (to Syria, Egypt,
  Babylon); "the house of God and the gate of
  heaven" four ways; the stone anointed, later
  the lid of Christ's tomb.
- ՃԽԱ (line 595): the martyrs and St George,
  Matt 5:10. Witness of heart, tongue and
  blood; what blessedness is (the Stoics, the
  Peripatetics, Epicurus; created and
  uncreated blessedness; three blessed
  natures); why the poor, the almsgiver and
  the persecuted have one reward; ten goods of
  persecution; twelve reasons the martyrs
  suffered gladly; blessings and woes; the
  kingdom on earth (freedom from sin) and in
  heaven; the pearl and the three marks of a
  sale.
- ՃԽԲ (line 779): the martyrs, Jas 1:17,
  opening with «Շնորհք եւ բարեկամութիւնք
  ազատք են». Gift as genus, grace and reward
  as species; gift, loan and wage; the true
  friend; why God tries His friends, and the
  order of trials (exile, Job, the prophets,
  the martyrs); the threefold wonder of the
  martyrs' offering; why they endured long (the
  Illuminator on the gibbet, Hadrian); why
  their sufferings do not equal Christ's; why
  we groan at their feast.
- ՃԽԳ (line 885): the martyrs, Jas 4:4. Six
  enemies of the soul; ten reasons the sinless
  saints are tried (Dionysius); bodily and
  spiritual adultery (idols, Muslims and
  Chalcedonians); love of the world
  (Chrysostom); suffering borne in vain, the
  wise and the foolish sufferer; Heb 12, the
  cloud of witnesses, the son and the bastard;
  Rom 8:30.
- ՃԽԴ (line 1022): All Saints, Phil 4:22
  (given as 4:23). Why the feast (the Pantheon
  in Rome); seven ranks of saints, each like
  fire: angels as fiery stones, virgins as the
  burning bush (Bernard), patriarchs and
  prophets as rivers of fire, apostles as a
  mountain, martyrs as chariots and horses,
  teachers as fiery words (Seneca), confessors
  as fiery eyes (Ambrose); seven ways love is
  quenched like fire (Anselm, Nilus).
- ՃԽԵ (line 1129): the archangels, Dan 7:9,
  "the Ancient of Days". God's darkness (in
  the manner of Dionysius); the old man and the
  child (Philo); "sat" and the four kinds of
  speech about God; the nine ranks in three
  triads and their work, the Church's nine
  orders and the catholicos as tenth; the four
  faces of Ezekiel's throne (the angels, the
  soul's reason, anger and desire, the monk's
  virtues, the evangelists, the Virgin, the
  Cross).

## Part 19 · ԳԼՈՒԽ ՃԽԶ-ՃԾ, ՃԾԱ-ՃԾԵ and ՃԾԶ-ՃԿ (sermons 146–160)

Three chapter groups, 1,195 lines: a sermon on
angels and devils, one on the archangels, four
on death, three on the dead (the last of them
on consolation) and seven short ones of
consolation. One `։` lacked a space
after it. Sermon ՃԽԷ is headed «Յայլմէ քարոզ»,
and so are ՃԽԹ and ՃԾԲ («Յայլէ», «Յայլմէ»).
The Digilib text numbers two sermons ՃԾԸ
(lines 1072 and 1107); kept, so the Contents
lists ՃԾԸ twice.

- ՃԽԶ (line 5): angels, devils and the elect,
  Prov 17:2. The nine ranks in three triads and
  two orders of the light coming down; the
  tabernacle as heaven (the holy of holies, the
  holy place, the court); Adam made lord of the
  earth; four meanings of "die the death"; ten
  questions on the devils (lines 71–240: where
  Satan came from, which rank fell, why no new
  angels and no salvation for them, why their
  sin is not forgiven, why Satan hates man, the
  princes of the air, nymphs and քաջք, the
  fiery dragon, its seven heads and ten horns,
  its tail, the three falls of Satan), then two
  more questions; the wise servant is man, the
  brothers are the angels, ten ways they are
  elder; four honours of man above the angels.
- ՃԽԷ (line 339): the archangels, Rev 12:7.
  Jacob's ladder as the Virgin; six reasons the
  war in heaven frightens us; when the angels
  fell (Monday); Ezekiel's twelve stones on
  Satan; Michael; guardian angels; Daniel's
  prince of Persia (Pope Gregory); four common
  and twelve particular helps of the angels;
  what to learn from each rank; five faults of
  singers; the devil's letter to lazy abbots.
- ՃԽԸ (line 454): Ps 115:15, the death of the
  saints. The most honoured of each kind; what
  death is; five kinds of death; good and bad
  death; four kinds of servants.
- ՃԽԹ (line 571): Sir 41:1 (given as 41:3),
  "how bitter".
  Four reasons: the soul parts from the body,
  death is bound to come (the prince who left
  for the desert), its hour, place and manner
  are unknown, all evils gather then.
- ՃԾ (line 639): Sir 41:3, "good is your
  judgement". God's agents in heaven, on earth
  and in hell; death just, without bribes,
  measure for measure; Alexander's stone; the
  peacock; the woman who was the world.
- ՃԾԱ (line 700): Sir 7:36 (given as 7:40). The memory of death
  teaches humility, contempt of the world (Saul
  on Gilboa), chastity (the monk and the
  harlot), almsgiving, repentance (Hezekiah,
  Nineveh). Ends without a doxology.
- ՃԾԲ (line 738): the dead, Job 19:21. True and
  false friends; why to preach on the dead;
  nine reasons to pray for them (levirate law as
  repentance, the two priests); how they are
  freed (prayer, alms, priests, gifts to the
  temple); the dead man at the monastery.
- ՃԾԳ (line 829): Sir 38:22 (given as 38:23).
  Seven sermons the dead preach; the king's
  shroud on a pole; Nebuchadnezzar's statue;
  the gate of death; the 24 hours as enemies;
  Christ's five wonders at His death, read for
  the sinner's death.
- ՃԾԴ (line 931): consolation, Sir 22:11
  ("weep a little"). Ten reasons not to mourn
  without measure (Job, the ship, the stone
  falling home, sleep, the garden).
- ՃԾԵ–ՃԿ (lines 988–1195): seven numbered
  sermons of consolation: four reasons to mourn
  a loss, answered; the house of mourning and
  the house of drinking (who may drink wine);
  six kinds of mourning; Hezekiah's fifteen
  years, why lives are long or short; why the
  wicked die early; why little children die
  (seven reasons, children of adultery); why
  the young die (old in soul, the builder,
  "he hastened from among the wicked").

## Part 20 · ԳԼՈՒԽ ՃԿԱ-ՃԿԵ and ՃԿԶ-ՃՀ (sermons 161–170)

Two chapter groups, 1,393 lines: the last three
numbered sermons of consolation, the Antichrist,
a long collected sermon on the resurrection,
two on the Second Coming, two on the day of
judgement and one on the saints. One `։` lacked
a space after it. ՃԿԶ, ՃԿԹ and ՃՀ are headed
«Յայմէ / Յայլմէ քարոզ».

- ՃԿԱ (line 5): Luke 2:29, the death of the
  old; why God takes some as children and leaves
  others to old age; ten reasons the elect die.
- ՃԿԲ (line 39): the three freedoms Christ gave;
  how the world chases the runaway servant; six
  pledges of eternal life.
- ՃԿԳ (line 73): the grain of wheat (John 12:24);
  the phoenix and the hoopoe; Elijah and the
  widow's son read as the resurrection; Jonah.
- ՃԿԴ (line 119): the Antichrist, 2 Thess 2:3.
  Ten afflictions of mankind; six questions:
  who he is, why he comes last, why God allows
  him, how he deceives, his four forerunners
  (Jews, persecutors, other nations, heretics),
  four helps (Enoch and Elijah, the days cut
  short, 1,275 days, the forty or forty-five
  days).
- ՃԿԵ (line 266): a collected sermon on the
  resurrection, 1 Cor 15, in ten questions
  (lines 271–657): whether it is, what it is,
  why it is late, the body eaten by fish, how
  the soul knows its body (the mark, the
  quicksilver), with what body (seven
  adornments), why immortal, with all limbs (the
  four orders at the judgement), at thirty, which
  bodies remain; twenty proofs that the souls
  wait for the judgement.
- ՃԿԶ (line 660): the Second Coming like
  lightning (Matt 24:27); five things: the day
  unknown, the Antichrist, the signs, the
  trumpet (the king who never laughed), the
  judgement in the valley of Jehoshaphat; six
  thunders and six lightnings of the sentence.
- ՃԿԷ (line 795): the same verse; the private
  and the common judgement; the six betrayers of
  the sinner (the thief's son who bit off his
  father's nose; heaven and the four elements),
  the three witnesses, the last fire, the judge,
  the game of dice.
- ՃԿԸ (line 956): Deut 32:22, "a fire is
  kindled in my anger": Sodom, the flood, Egypt,
  Korah, Elijah, Babylon, the devils, the
  persecutors, the judgement, the three levels
  of hell, the fiery worms.
- ՃԿԹ (line 1130): Isa 13:6; the fifteen signs
  of the fifteen days (from "the books of the
  Jews"), why they come; twelve reasons to fear
  the judgement.
- ՃՀ (line 1248): the saints, Ps 83:5. The womb
  that bore Christ; what blessedness is not
  (pleasure, riches, honour, power, health);
  the joy of the saints from six sides; the
  144,000.

## Part 21 · ԳԼՈՒԽ ՃՀԱ-ՃՀԵ (sermons 171–175)

One chapter group, 851 lines: the last sermons
of the volume, on the Kingdom and on the feasts
before Christmas (the Armenian Christmas is on
6 January). No `։` lacked a space after it.
Only ՃՀԱ, ՃՀԳ and ՃՀԵ have a `(Գլուխ X)` line;
the calendar note (line 193) and the sermon on
Ps 151 (line 429) have none, so the Contents
lists three sermons (contents() not changed:
the two have no number in the text).

- ՃՀԱ (line 5): «Յայլմէ քարոզ», the glory of
  the Kingdom, Matt 25:21. Ten parts of
  blessedness, five of the body (beauty,
  lightness, strength, health, eternity) and
  five of the soul (wisdom, love, honour, freedom
  from care, joy); the Kingdom as a city (the
  twelve gates, the tribes' names explained), a
  house (seven pillars: seven ranks of saints)
  and a garden (the five senses); holiness.
- Line 193: the cause of the conception of John
  the Baptist, kept on 10 October: a reckoning
  with the Hebrew and Roman calendars (Tishri,
  the feasts of atonement and tabernacles) and
  four reasons for a Saturday.
- ՃՀԳ (line 243): the four feasts before
  Christmas (David and James, Stephen, Peter and
  Paul, John and James): what a feast and its
  eve are, why eight days; why four (the throne
  of Ezekiel, the rivers of Eden, the elements,
  the virtues); why seven saints (Artemon, the
  seven shepherds of Micah 5:5).
- Line 429: Ps 151:1, "I was small among my
  brothers": the psalm "outside the number";
  David, mankind and the Word incarnate; why the
  firstborn were passed over; the harp.
- ՃՀԵ (line 641): Ps 131:11, the oath to David;
  why Christmas is on 6 January and not 25
  December (fifteen proofs, Artemon, Makar of
  Jerusalem); the fruit of the womb; David
  compared with Christ in ten ways; ten honours
  of James, his death from the temple tower.

## Part 22 · ԳԼՈՒԽ ՃՀԶ-ՃՁ (sermons 176–180)

One chapter group, 857 lines: the feasts after
Christmas, on Saint Stephen and on the apostles
Peter and Paul. No `։` lacked a space after it.
Every sermon has its `(Գլուխ X)` line, so the
Contents lists all five.

- ՃՀԶ (line 5): Stephen, Acts 6:8, in four
  heads: the name (Stephen means crown, six
  kinds of crown), his kin (of Judah, a young
  servant of Caiaphas who spread his cloak
  before the Lord, baptized by Peter and John
  under a crown of light), the seven deacons;
  "a man": the image of God in ten ways, the
  natural good sown in us for twelve reasons,
  the manly deed (Stephen against Peter and
  John); "full of grace and power" (ten ways);
  "signs and wonders" (six differences); the
  false witnesses, the stoning, Saul.
- ՃՀԷ (line 213): Acts 7:55, "I see the heavens
  opened": twenty honours of the firstborn;
  twelve reasons his face shone like an
  angel's; Stephen saw more than the patriarchs,
  prophets and apostles; ten reasons the
  heavens opened; why the Son stands and does
  not sit (ten); twelve reasons for the
  stoning; love of enemies.
- ՃՀԸ (line 401): Peter and Paul, John 21:15:
  the third feast after Christmas (the numbers
  three and two); the two great lights: Peter
  the sun (Christ's four properties given to
  him, four degrees of light, Judah's blessing,
  the three Roman kings who will not bow to the
  Antichrist, five signs of love), Paul the
  moon (ten likenesses).
- ՃՀԹ (line 524): the same verse: the meal by
  the sea (the fire, bread, fish and honeycomb;
  the boat; six reasons for fishing at night;
  the 153 fish); why love is asked, of Peter
  alone, three times, and why he did not say
  "more than these"; the lambs and the sheep;
  "when you are old": Peter crucified head
  down, right and left at the liturgy, the
  meaning of the cross; Peter and Paul
  together; Rome.
- ՃՁ (line 674): Paul, Rom 1:1: ten honours;
  whether he is of the twelve; why fourteen
  letters; why the apostles, not the prophets,
  put their names; his name (mouth of a
  trumpet, chosen and wonderful, calm, small);
  seven kinds of service; God's four calls
  (Samuel); six kinds of sending and ten works;
  "set apart", "the gospel of God"; the love of
  the two apostles; gold, wings, the ivory
  throne, a spring.

## Part 23 · ԳԼՈՒԽ ՃՁԱ-ՃՁԷ (sermons 181–187)

One chapter group, 833 lines. One `։` lacked a
space after it, inside a word (line 258,
«յորժա։մ» for յորժամ): the split cut the word
there, so the two halves were joined again and
the line keeps the stray `։`; the translation
has «երբ» and no stray mark, so this is the one
line where the `։` counts differ. Every sermon
has its `(Գլուխ X)` line, so the Contents lists
all seven. The last two texts are not by
Grigor: they are about him.

- ՃՁԱ (line 5): John and James, John 21:20, in
  four heads: why their feast comes last of the
  four (six reasons); twelve honours of John
  (kin of Christ through Salome, daughter of
  Joseph; virgin; the beloved disciple; the
  breast at the supper; son of the Virgin; son
  of thunder; Patmos; "till I come"); his
  praise (the name, Plato, Aristotle and
  Pythagoras, the sun, the Euphrates, fire, the
  eagle, justice, the fourth gospel); "Peter
  turned": the active and the contemplative
  life, against the belief that John did not
  die, his body taken up after three days
  (Constantine's search); James killed by Herod.
- ՃՁԲ (line 172): Hosea 6:4, "as the morning
  ... as the early and late rain": Christ the
  morning (ten reasons), the early and late
  rain (ten), mercy and justice as light and
  dew, the apostles as light (ten), James the
  early rain and John the late, the evangelists
  and the years they wrote.
- ՃՁԳ (line 270): monks, Mark 10:29: why they
  are called solitaries, the monozon and the
  vested monk, the rite (the cutting of the
  hair, the five and the four garments), seven
  good ways and seven bad ways.
- ՃՁԴ (line 350): the church, Ps 67:26, in
  seven heads: why we pray in church (the
  servant before the king, ten ways), why the
  building and the people share one name, why
  the church is a bride, the daughter of Zion,
  why the upper Zion is a city, the church as
  heaven on earth, the bema, the altar, the
  lamps and the incense.
- ՃՁԵ (line 526): Grigor's eulogy at the burial
  of his teacher Hovhan Vorotnetsi: his kin
  (Sisakan, of Vorotn), the likeness to the
  patriarchs from Adam to Joshua, the
  beatitudes, "second Illuminator", "second
  Cyril"; the lament («Ո՛վ ...» twenty times,
  lines 646–665); the dust of his feet, knees,
  hands and head; the grave he shares with
  Maghakia.
- ՃՁԶ (line 718): a eulogy of Grigor by Arakel
  vardapet, a pupil of Hovhannes Kokhik: a
  prayer to the Holy Spirit, then Grigor's
  virtues, his nights and days, "Gregory the
  rabbuni" (lines 786–795).
- ՃՁԷ (line 804): Mesrop vardapet's verses on
  Grigor, four-line stanzas with one rhyme.
  The first letters spell the author's name
  and more (Ի, Մ, Ե, Ս, Ր, Ո, Պ ...): the
  acrostic is not kept in the translation.

## Part 24 · ՃՁԸ and the back matter

The last part, 1,020 lines, no group line (the
Digilib file has none). One `։` lacked a space
after it: «237։՞՞՞» in the index (line 374),
kept whole on its line. Only ՃՁԸ has a
`(Գլուխ X)` line, so the Contents lists the
start and ՃՁԸ, titled by its parenthesised
heading on line 5.

The split differs from the sermons: Digilib
lines 8–887 (the list of sermons and the
index) are one entry each and are kept one
entry a line, with no blank line between them;
only the prose (the colophons and the greeting)
is cut into sentences, with a blank line around
each paragraph.

- ՃՁԸ (line 5): Grigor's colophon: written in
  856 of the Armenian era (1407), under the
  door of the Holy Apostles and «Ստաթէ» (kept
  as a name, Ստաթե; perhaps a misprint); three
  reasons for the book; the plan of the two
  volumes (ՃԿ sermons in the winter, ՃՁԴ in
  the summer); «նորին» and «յայլմէ» headings
  explained; a rhymed request to be remembered
  (lines 40–51): his teacher Hovhannes
  Vorotnetsi («մակորոտէի», read as "surnamed
  Vorotnetsi"), his nephew, Hakob rabbuni of
  Goghtn, the readers and copyists.
- Line 53: the list of the 188 texts (lines
  54–241); titles cut short on Digilib («օրի»,
  «եգիպ», «Պետ եւ Պօղ») are translated whole;
  line 83 lacks its number 30, as on Digilib.
  «Հայր մեղայի» (line 63) is kept as a title,
  without quotation marks.
- Line 242: the index of notable sayings, by
  the Grabar alphabet; the letter lines (Ա, Բ,
  ...) are copied, and the entries keep the
  Grabar order, so the translated entries are no
  longer alphabetical. The numbers are pages of
  the printed book. Some letters hold entries of
  another letter (Ձ holds Լ and Ճ entries, Ը
  holds Թ entries), as on Digilib. Line 273
  ends in «՞՞՞՞» with no number, kept.
  «Ռիշտն» (line 789) is read as ժլատ;
  «Սիրոյ մեղութիւնն» (line 818) as «Սիրո
  մեծությունը».
- Line 934: «Վասն ողջունի», a short treatise
  on the greeting, Matt 10:12, in eighteen kinds
  of greeting (Adam, Noah, Abraham, Moses, the
  Annunciation, the apostles ...), gathered by
  "a monk only in name, Petros" (line 984). It
  has no `(Գլուխ X)` line. Line 970: «Տէրն
  առան տոհմ աշակերտսն իւր» is garbled; read as
  "the Lord to his disciples". «Եփրեմ խուրի»
  (line 981) is kept as Եփրեմ Խուրի (Ephrem
  the Syrian?). The Bible quotations in it are
  long and some parentheses do not close, as on
  Digilib.
- Line 986: the printers' colophon: finished
  25 October, Armenian era ՌՃՂ (1741), in
  Constantinople, under Catholicos Ghazar and the
  patriarchs Grigor and Hakob; the four reasons
  for printing; the patron mahtesi Shahnazar and
  his family, the typesetters and the corrector
  Martiros, who made the index. «Վ Ե Ր Ջ» is the
  last line, copied.

## Notes on the text

- The Digilib text has many misprints; repeated
  passages and whole repeated sentences are kept
  and translated as they stand; a plainly misspelt
  single word is translated as the word meant (for
  example part 3 line 399 «ուրախանամք» for
  «ուրանամք»).
- Sermons ԺԶ and ԺԷ are headed «Յայլմէ քարոզ»,
  "a sermon from another": perhaps not by Grigor.
- Some numbered lists skip or repeat a number
  (e.g. two "second"s); kept as in the text.
- Part 5 line 1238 is a stray «Իսկ վերատեսակ։»
  (a false start of the next line); kept as a line
  of its own.
- Part 5 line 1447 reads «կարեն գալ» ("can come")
  where the sense needs «ոչ կարեն»; translated as
  «չեն կարող գալ».
- Part 6 line 421: sermon ԽԵ is only a heading;
  the next line starts group ԳԼՈՒԽ ԽԶ-Ծ.
- Part 6 line 607 is a stray fragment «պատւով ե»
  between two sermons; kept as «պատվով ե».
- Part 6 line 585 reads «եւ զայս ունին հրեշտակք»
  ("and this the angels have") where the sense
  needs «ոչ ունին»; translated as «չունեն».
- Part 6 line 590 reads «զի ժամ» where line 595
  shows "three hours" is meant; translated as
  «երեք ժամ».
- Part 6 line 699 reads «կամ սիրով» ("or by
  love") among punishments: «սրով» (by the sword)
  is meant and translated.
- Part 7 line 271 reads «սատանայն շահնա» ("Satan's
  gain") where the liar is meant («ստախօսին
  շահն»); translated so.
- Part 7 line 561 ends in a stray `?` before a
  paragraph break; kept.
- Part 7 lines 863 and 882 (a definition of
  laughter, «ստերիւրեցելոյ ... հագագի», and a
  saying «մի ծաղր յանգուքն») are garbled;
  translated by the sense.
- Part 8 line 263 reads «2Օ» (an Armenian Օ for
  the zero); written as 20.
- Part 8 line 369: sermon ԿԳ breaks off in the
  middle of a sentence («զի ախտիւ»); the next line
  is the heading of ԿԴ. Kept as it stands.
- Part 8 lines 518 and 552 open a quotation that
  is never closed; the parentheses are kept as in
  the Grabar.
- Part 8 line 711 reads «եհար» ("struck") where
  «եհան» ("brought out") is meant; translated so.
- Part 8 line 905 starts «Երրորդ՝ կերակրէ.
  հերծուածօղքն»; the stray verb is left out.
- Part 8 line 1126 ends in the abbreviation «յաւ»
  (for յաւիտեանս); written out in full.
- Part 9 line 186 ends in a `)` with no opening
  one; kept.
- Part 9 line 338 reads «հարբեցօղ» ("drunkard")
  among the virtues affliction brings: «համբերող»
  is meant and translated.
- Part 9 line 526 reads "a hundred and eighty-five
  troops" without «հազար» (line 532 has it); kept
  as it stands.
- Part 9 line 583 reads «ըստ գտանք»: one word,
  «ըստգտանք» ("reproach", as «ըստգտանիցեն» in
  part 11 line 1081); translated «հանդիմանություն»
  (first rendered «զղջում», corrected with part 11).
- Part 9 line 608 reads «թողութիւն եւ թողութիւն»
  (kept) and «զի ունին միաբանութիւն», translated
  as the question of 2 Cor 6:14 («ի՞նչ
  միաբանություն ունեն»).
- Part 9 line 668 opens a quotation that is never
  closed; kept.
- Part 10 line 6 has the verse and `(Գլուխ. ՀԶ)`
  on one line (no `։` after the verse); kept.
- Part 10 line 75 again reads «ըստ գտանք»
  (as part 9 line 583); translated the same way.
- Part 10 lines 380–420 (on greed, starting in
  the middle of a sentence) and 422–510 (on the
  creation of woman and on marriage, starting
  with a stray «ւ») stand after the doxology of
  ՀԸ; they belong elsewhere but are kept and
  translated where they stand. Line 389 is a
  broken repeat of line 390; kept.
- Part 10 line 391 reads "for Ս reasons"; two
  follow, so «Բ» is meant: translated «երկու».
- Part 10 line 620 repeats «Երկրորդ» for the
  third; kept.
- Part 10 lines 190 and 548 and 555 open
  quotations closed on a later line or not at
  all (lines 191, 556; 548 never); kept.
- Part 10 line 725 reads «Մետանասերորդ» for
  «Մետասաներորդ»: translated «Տասնմեկերորդ».
- Part 10 line 818 reads «պատարագս» where
  «պարագայս» (circumstances) is meant;
  translated so.
- Part 11 line 414 opens with a `)` that has no
  opening; lines 414–417 repeat the verse in a
  garbled way. Kept as they stand.
- Part 11 lines 566 and 587 start with a small
  letter: a sentence cut by a paragraph break;
  kept.
- Part 11 lines 616, 622 and 624 give a number
  that the list after them does not match (seven
  for nine, four for three); kept as numbered.
- Part 11 lines 89, 136, 213 and 1084 open a
  quotation that is never closed, and 768/770,
  1098/1099, 1134/1135, 1268/1271 close it on a
  later line; parentheses kept as in the Grabar.
- Part 12 line 102 reads «Տուր բաժին եւ Բանց»
  for «եօթանց» ("to seven", as in lines 117,
  129, 158) and gives Eccl 11:2 as "the psalm";
  translated «յոթին», "the psalm" kept.
- Part 12 line 98 reads «հանդերձն Ադանիս»;
  translated as Adam's garment of light.
- Part 12 lines 154 and 333 open a quotation
  that is never closed; 440/441, 473–475,
  799/800 and 1241/1243 close theirs on a later
  line;
  parentheses kept as in the Grabar.
- Part 12 line 183 (sermon ՂԷ) breaks off at
  «եւ»; line 185 has the heading of ՂԸ, its verse
  and reference on one line. Kept.
- Part 12 line 295 says the boys who mocked
  Elisha died "in Bethlehem" (Bethel in 2 Kings
  2); kept.
- Part 12 line 567: «աղքատ եւ օդեաց դասքն» is
  translated "the ranks of the poor and of
  orphans", and «երկրաւոր» (earthly) garment as
  «երկնավոր», which the sense needs.
- Part 12 repeats words or phrases at lines 383,
  568, 629, 758, 813, 883, 975, 1030, 1035 and
  1042; kept and translated as they stand.
- Part 12 line 789 reads «երեք ազգ փրկութիւն»
  where the list (foundation, blessing, vessels)
  needs «սրբութիւն»; translated so. Lines 719
  and 789 carry two sentences without a `։`.
- Part 12 line 887 garbles Ps 111:1; translated
  by the sense (blessed is the man who delights
  in his commandments). Line 900 garbles Col 4:6;
  translated as it stands.
- Part 12 lines 1064–1065 go from «Մին» to
  «Երրորդ» with no second; kept.
- Part 12 line 1097 gives the reference as
  «Յայտ. 123. 1» (for 12:1); kept.
- Part 13 line 85 calls the seven-headed beast
  "eight-headed" to match eight causes of heresy;
  line 54 has «մայր կռապաշտութեան» where line 10
  has «պոռնկութեան»; both kept.
- Part 13 lines 98 and 122 end in a `)` with no
  opening one (98 a stray bit of the verse);
  kept. Lines 250, 261 and 294 start with a small
  letter (a sentence cut by a `։`); kept.
- Part 13 line 116 reads «Որպէս մերկն է
  հրեշտակն» for «մեկնէ» ("as the angel
  explains"); translated so. Line 150 reads «ի
  տասն պատճառի» where "divided into ten" is
  meant; translated so.
- Part 13 line 166 repeats a phrase; line 934 is
  a broken repeat of line 933; line 1130 repeats
  «առաքեալն չափ եւ սահման դնէ մեզ». Kept and
  translated as they stand.
- Part 13 line 237 garbles Ps 44:14 («ի վերջ
  աւորս յոսկէ հուռս»); translated by the sense
  (inside, in gold fringes). Line 374 «առաքիաննայ»
  is translated as "is present with" (Gregory of
  Nyssa on virginity).
- Part 13 line 506 quotes 1 Tim 5:6 as «Գիրք
  այրին»; translated «Փափկասուն այրին», as the
  verse reads.
- Part 13 line 532 («զսուրէն ատեաց եւ խոտեաց
  զԱնդրանիկն») is unclear; translated as it
  stands, the two words taken as names.
- Part 13 line 615: Gregory is taken «ի կեսարի
  Աստուծոյ»; translated "God's Caesarea". The
  bird's names «գուրգուր» and «դռուն» are kept.
- Part 13 line 700 has "fifty men" (Ծ) in the
  Roman senate where 1 Macc 8:15 has 320; kept.
- Part 13 line 724 «Նա հաղ» and «ասախ» and
  «շարղ դատաստանի» (the Ishmaelites' laws) are
  translated by the sense (no wrong, order, just
  judgement). Line 730 repeats a clause; kept.
- Part 13 line 1030 gives the reference as
  «Առակ. 3ծ. 8» (Ծ for the zero); written as 30.
- Part 13 line 1016 announces three glories and
  lists two (the second has two kinds); kept.
- Part 14 line 79 reads «Որ մուրճ է» ("who is a
  hammer") among the sick: «մունջ» (dumb) is
  meant and translated. Line 86 «Զգացան
  հերձուածողաց գասս» is read as the wolves
  (գայլս) of the heretics.
- Part 14 line 122 reads «կրկին եւ երեք կին
  չար»: «երեքկին» (threefold) is meant;
  translated so. Line 180 «քահանայն ե զօրէնս»
  is translated "the priest knows the law".
- Part 14 line 136 repeats «իմոց»; line 172 is
  a broken repeat («...որք աս վայ եւ եղուկ ասաց
  մեծատանց...»); lines 729 and 730 are the same
  verse (2 Tim 3:12) twice. Kept and translated
  as they stand.
- Part 14 line 201 opens a parenthesis twice
  (a repeated clause) and closes it once; lines
  165 and 386 have a `)` with no opening; line
  325 opens one never closed, and 110, 156, 172,
  269, 347, 371 and 708 close theirs on the next
  line. Parentheses kept as in the Grabar.
- Part 14 lines 213 and 217: «Վարձատրեսցին։»
  stands alone where a "first" is missing, and
  217 starts with a stray `.`; kept.
- Part 14 line 295 lists the four kinds of
  hearers with "hear and do" twice (the second
  should be "do not hear and do", as line 298);
  kept.
- Part 14 line 420 says the counsellor has "the
  face of a sick man" (հիւանդի); the next lines
  make him the physician: translated «բժշկի».
- Part 14 line 467 «յարմարութիւն» is
  «յիմարութիւն» (1 Cor 2:14); translated
  "foolishness". Line 494 «կարէ ի Աբել» is read
  as «կարէ որսալ» ("can catch").
- Part 14 lines 618–620 cut the word «չար»
  across a paragraph break («չա» / «ր
  զաւակացն»); the translation is cut the same
  way.
- Part 14 line 715 «ի կարգ որ դէգրութեան» is
  «որդեգրութեան» (adoption); translated so.
- Part 15 line 6 garbles Isa 1:17 («Դատ արեէ
  որ բոյն. եւ դատ իւաւունսայրւոյն»); translated
  by the sense. Line 10 ends in a `)` with no
  opening; lines 115, 331, 369, 429/430 and
  500/501 open a quotation closed later or not
  at all. Parentheses kept as in the Grabar.
- Part 15 line 162 reads «ի խոյ հարդ երկոտասն
  առաքելոցն»; translated "and for the twelve
  apostles". Line 181 «անօրէնութիւն փրկչին» is
  «տնօրէնութիւն» (economy); translated so.
  Line 216 «ողորմութեան» among the pearl's
  properties is «ողորկութեան» (smoothness);
  translated so.
- Part 15 lines 315–373 (a passage on Eccl 11:1
  and on almsgiving, starting with «սականն»)
  stand between ՃԻԲ and ՃԻԳ; kept and translated
  where they stand.
- Part 15 lines 377 and 459 give «1Օ» (Օ for the
  zero); written as 10. Line 589 «մարգէն
  անգէաս» is the prophet Haggai. Line 735 reads
  «Ոզիմ» for Ոզիա (Uzzah, line 618); translated
  «Ոզիան».
- Part 15 line 727 carries two sentences without
  a `։` («...մուկն. Չորրորդ՝...»); kept.
- Part 16 line 101 garbles 2 Kings 4:1 («որոյ
  այրն զբազում մարգարէս եւ ասէ»); translated by
  the sense. Line 97 names the «դաղմատացիք»
  (Dalmatians), a western nation that tithes.
- Part 16 numbered lists: line 165 goes from
  «Երկրորդ» to «Չորրորդ»; line 617 reads
  «Երորորդ» for the second (translated
  «Երկրորդ»); lines 745–747 have two
  «Երկրորդ»; lines 797–808 give one meaning of
  the name for each number, Չորրորդ to
  Վեցերորդ. Kept as numbered.
- Part 16 lines 249 and 507 «լոյսն սեռն» are
  read as "strong light"; line 335 «աղեալ» as
  «եղեալ»; line 588 «Արդ ամպ» as «Անդ»; line 619
  «ի վասն ալեաց» as «ի վերայ ալեաց»; line 731
  «ծնէղս» as «ծնօղս»; line 841 «հին էր» as «էր»;
  line 843 «յերկիս» as «յերկինս».
- Part 16 lines 353 and 372: «արտեւան» /
  «յարատեւան լերինն», where Christ showed He
  did not suffer; kept as a name, «Արտևան լեռ».
- Part 16 line 596 «առ աչօք» (in appearance
  only) is translated «առերևույթ».
- Part 16 lines 797–802 play on the name:
  without the վ, «վարդավառ» reads «արդաւար»,
  "now booty"; kept as «արդավար», «արդ՝ ավար».
  Lines 803–807 play on վարդապետ, վարժապետ.
- Part 16 repeats words at lines 395, 441, 760,
  775, 915 and 1010, and line 1055 is a broken
  repeat of line 1056; kept and translated as
  they stand.
- Part 16 line 816 gives Prov 31:29 as «Սաղ. 31.
  29»; line 819 starts with a stray «ճ»; lines
  281, 801, 857 and 1020 start with a small
  letter. Kept.
- Part 16 lines 564–566 put the comment on
  «ճաշակել» inside parentheses; lines 55–57,
  70–71, 101–102 close a quotation on a later
  line, and 753 and 763 never close theirs.
  Kept as in the Grabar.
- Part 16 lines 823–824 and 943 are garbled
  (the opening of the Dormition sermon; John's
  cypress wood and the image); translated by
  the sense. Words added in parentheses where a
  verb is missing: lines 277, 376, 378, 485,
  511, 921.
- Part 17 has many misprints, translated as the
  word meant: line 13 «ալ» (այլ), line 55
  «հատի» (հոտի, as in line 54), 85 «բարկութեամբ»
  (բարութեամբ), 142 «նման» (մնան), 204
  «ուրրգազանք լկարեն» (ուր գազանք ոչ կարեն),
  238 «կոտն» (հոտն), 383 «տտամբն» (tail), 627
  «եկիրս» (երկիրս), 630 «ախեալ» (փակեալ), 723
  «մազ» (մեզ), 739 «եւ ն» (կոյսն).
- Part 17 line 59 reads «հաշտութիւն աշխարհիս»
  (peace with the world) where «հեշտութիւն»
  (pleasure) may be meant; translated as it
  stands.
- Part 17 garbled lines, translated by the
  sense: 72 «զցաք ոսկւով» (as "covered with
  gold"), 104 «երբէք հոգայ» (as "was never
  wrecked"), 194 «ի քնիշտ ջհտնոյն» (as "sought
  elsewhere", after line 193), 218 «մատնէ
  հարեն» (as "seal with a ring"), 225, 283
  ("three ranks; three of the bishops", kept as
  it stands), 304 «Եւ սուրբք են անպտուղ» (as
  "these are fruitless"), 500, 547, 558, 885
  («ճշմարիտ տօր»), 901 «մեցուցեալ» (as
  "nurtured").
- Part 17 repeats a clause at line 101 and a
  whole line at 296–297; line 163 repeats
  «պահեաց»; kept. Line 349 closes a quotation
  it never opened; kept.
- Part 17 line 780 has Rebekah bear Joseph
  (Rachel is meant); translated as it stands.
- Part 17 line 762 tells Salome the midwife
  apart from the mother of Zebedee's sons:
  «զԵբեթեայ» is read as Zebedee.
- Part 18 misprints, translated as the word
  meant: line 103 «ուրուկ» (a leper), 160
  «եպատ առնուլ» (the snake's skin), 253
  «եկոտասան» (երկոտասան, twelve streams), 312
  «դաւ եմու» (դատ եմուտ), 390 «միաստութեան»
  (իմաստութեան), 533 «ի մանալին» (իմանալին),
  694 «ընտելոց» (ընտրելոց), 726 «սրկութիւն»
  (փրկութիւն, so "salvation" twice), 871
  «ԶԱստուած Աբան» (Աստուածատես), 879
  «յորդւոց հանեմք» (յոգւոց, sigh), 1114
  «բիրով» (սիրով), 1116–1117 «շրջանի»
  (շիջանի), 1126 «Երկնութիւն» (երկայնութիւն),
  1277 «Երորորդ» (the second).
- Part 18 line 88 starts with a stray «տ»;
  left out. Line 261 lacks «ոչ» («երկնչէին ի
  սմանէ դեւք», where the sense needs "would
  not fear"); translated by the sense.
- Part 18 garbled lines, translated by the
  sense: 99 «զի մերոյ, եւ վերանալոյն» (as
  "after our Lord's ascension"), 110 and 248
  «մեծեալ արեամբ» (as "honoured with blood"),
  114 «ի Խորափտի» (a deep pit), 137 «եւ եղեւ
  անօէ թագաւորական» (as "became a royal
  rod"), 369 («եւ ակն խաչին ...», kept as it
  stands), 959 «յաղցաւոր» (extreme poverty),
  960 «վասն որդւոյ իւրոյ» (as "for Him").
  Line 119 «յողորգոմեանն» is unclear; written
  «Ողորմյան».
- Part 18 repeats: line 93 a clause, 168 a
  broken start of 169, 400–401 again at
  402–403 (the litany), 464 a broken start of
  465, 997 a clause, 1117 «յինքեանց», 1288 a
  whole line, 1252 a quotation; kept.
- Part 18 numbered lists: line 447 goes from
  the second to the fourth; 1078–1079 repeat
  «Երկրորդ»; kept. The four woods of the
  cross differ: line 171 has a crossbeam of
  «նոճի» and a base of palm, lines 225 and
  1399 a base of «նոճի» and a crossbeam of
  palm; 227–229 and 1400 give
  meanings for three woods only. Kept.
- Part 18 line 527 opens a quotation twice and
  closes it once; 1159 closes one it never
  opened; 656/657 (Matt 5:4–5) is split by the
  sentence cut; kept.
- Part 19 misprints, translated as the word
  meant: line 87 «գտակ» (գտիչ, inventor), 141
  «խոստացեալ» (հաստատեալ), 435 «պահեհ»
  (պատեհ), 451 «զդիրն» (զգիրն), 543 «չարիւք»
  (չորիւք), 553 «տապան» (տապար, axe), 572
  «գտան» (դառն), 634 «ով հագի» (ով հոգի), 648
  «Ղուկամ» (Luke), 708 «ի միաբերել» (ի միտ
  բերել), 711 «օդ տակար», 736 «զիջաւ» (նստաւ),
  756 «աստոցէ», 800 «կատես» (կարես), 802
  «տիաթիկս» (a will), 875 «Ով մխիր» (ով մոխիր)
  and «մեզօք» (մեղօք), 921 «վարդագոյն տաճարին»
  (the temple veil), 941 «Տէր եւ եւ» (Տէր ետ),
  972 «զի մասունս» (զիմաստունս), 1037 «Նաբաթ»
  (Nadab), 1044 «ընդ երկոյս» (ընդ երեկոյս),
  1057 «նա խահարքն», 1059 «թաբաթսն» (weeks),
  1109 «վաղամարդ» (վաղամահ), 1129
  «նախահոգակ» (նախախնամ). Lines 1041–1045
  read «չափ սուրբ» for «չափ սգոյ».
- Part 19 lines where a word is missing or
  wrong, translated by the sense: 110 «Քրիստոս
  զնոսա փրկեաց» (did not save them, as the
  question in 105 asks), 272 «երկու քաղաք»
  (the second city), 326 «երկրաւորք եւ
  երկրաւորք» (heavenly and earthly), 410
  «այլ բռնադատեն» (but do not force), 722 «առ
  ի նշանակելոյ զաշխարհս» (to despise the
  world). Words added in parentheses: lines
  152, 162, 193, 240, 295, 330, 400, 418, 598.
- Part 19 garbled lines, translated by the
  sense: 92 (Isa 14:13–14), 121 and 129
  «տրտընջականն» (the murmuring conscience),
  162 «այլ կոչին» (the Al demons of
  childbirth), 645 and 673 «սիրեցէքն» (as the
  book of Wisdom), 683 «տիելերական» (as
  Macedonian), 701 and 830 (the verse, «ի միտ
  Աստուած» for «ի միտ ած»), 716, 726 «որպէս
  ասէ եզակի» (as "one says"), 730, 772 (Eccl
  9:10), 822, 834 (kept as it stands), 839
  «բարառնաբար» (as "without voice"), 1036 (Isa
  5:11–12), 1050 «անխայ» (as "forbidden"),
  1055, 1143, 1173, 1182 («չորք ոմանք» as
  "some"). Line 602 «հնգեկաւ» is read as "by
  inheritance", 783 «կոնդին» as the maimed,
  and «անդարձ» (791 ff.) as a bequest.
- Part 19 kept as it stands: line 89 calls
  Satan «մայր» where 87 has «հայր»; 269 «ծառայ
  չար» for the verse's «իմաստուն»; 367 "ten
  heads and seven horns"; 629 "three causes"
  after four; 227 a repeated clause; 277 a
  repeat of the end of 276; 337 a repeated
  phrase in the doxology; 868 lacks «ուր»;
  1171 a stray «այլք»; 901 and 906 go on
  "sixth", "seventh" after a sub-list under
  "second". Line 111/112 is one sentence cut
  by a `։` («որպէս։ / մարդն ...»).
- Part 19 quotations: 344 ends in a `)` with no
  opening; 953 and 1047 open one never closed
  (1047 opens twice); 278/279, 333/334 and
  377/378 close theirs on the next line; kept.
- Part 19 names: 86 «մեդոթ» (Methodius), 214
  «յուսախանոս» (Justin), 399 «Գրիգոր պահն»
  (Pope Gregory), 415 «գաղգաղայ» (Gilgal), 715
  «Բեռնարատոս» (Bernard). Ezekiel's stones at
  377 keep their names (գրճազմ, մելեսիկ).
- Part 20 misprints, translated as the word
  meant: line 975 «սասան» (սաստ), 593 «ասցին»
  (to shine) and «իթափօրակն» (Tabor), 754 and
  1182 «սիրեցէքն» (Wisdom), 991 «կորխ եւ դադար
  եւ Տբիրօն» (Korah, Dathan, Abiram), 996
  «Նաբաթ» (Nadab), 1002 «Բելբեգովր»
  (Baal-Peor), 1079 «զահակի» (a mirror), 1160
  «կարծեն» (կրծեն), 1186 «զԱքարիա» (Zechariah),
  1210 «ծեծութիւն» (մեծութիւն), 1362 «քեզ»
  (քան).
- Part 20 garbled lines, translated by the
  sense: 94–95 (the widow as the four elements,
  «զհայիլն» as the image), 1265 (Eccl 10:17,
  «թագաւոր քո շարիք», as "temperate"). Lines
  941–944 «սաթրինճ» are thrown from the hand
  into a cup: translated as dice (զառ). Line 983
  «իսհաշ» is read as «իսպառ».
- Part 20 kept as it stands: line 86 «ի մեռեալ
  ի մեռեալն»; 346 «մեղեալք ի Քրիստոս» (for
  մեռեալք); 326 and 581 repeat a clause; 702
  announces three ways and gives four; 925 a
  broken repeat («Չորրորդ՝ եւ ոչ է ստեղծեալ»);
  1169 numbers the eighth day «յոթներորդ»; 644
  numbers the fifteenth proof «Հինգերորդ»;
  99/100 is one sentence cut by a `։`.
- Part 20 quotations: 266/267 (the heading), 611,
  826, 930, 994 and 1392 open one closed later
  or never; 645, 1252 and 1253 end in a `)` with
  no opening; kept.
- Part 20 abbreviations written out: line 264
  «յաւ», 793 «յաւի».
- Part 21 misprints, translated as the word
  meant: line 123 «տասն այս» (տանս, this
  house), 154 «Սիրաք» (սիրտք), 205 and 696
  «որթաքաւութեան» (the atonement for the calf,
  as 708 explains), 262 «անօրէնութեան»
  (տնօրէնութեան), 291 «յերեան ի խազալ», 407
  «նագայլ» (նա գայլ), 502 «վասն մար» (մեր),
  738 «Մետասաներորդ» (eleventh), 783
  «անմահացաք» ("we died" by the fruit, as the
  sentence needs).
- Part 21 lines where a word is missing,
  translated by the sense: 72 («զոր ոք ունի»:
  "no one has"), 274 («աղաչեցեալ» read as
  "killed"), 534 «Եւ նա» (as "first").
- Part 21 garbled lines, translated as they
  stand or by the sense: 196 and 197 «Եւ
  հոռոմոցն մահը» (twice; read as the number
  ՄԱՀԸ of the Roman year), 211–212 (the day of
  the week from the «կրկնակ» and the
  «եօթներեակ»), 233 «ի սեպտեմբերի Իսրայէլէ»
  (kept as "in September, from Israel"), 307
  (the fifth reason for feasts), 324, 400 (the
  four smiths and four horns of Zech 1), 424,
  613 «Այնչափ, մինչ», 689 «զԻփիանոսէ» (kept as
  a name, Զիփիանոս), 796 (Ps 112:5–6), 834
  (after Joseph saw the baptism).
- Part 21 kept as it stands: line 223 gives
  Tishri 23 where 219 has 24; 516 counts four
  strings as the four elements and three
  virtues; 642 gives the verse as «Սաղ. 131.
  111»; 702 gives Tishri 21 where 214 has 22;
  816 has Christ rise at thirty-four; 241 ends
  in a stray «եւ»; 830 and 831 have James say
  the first liturgy at Vardavar.
- Part 21 quotations: 83/84, 299/300, 340/341,
  564/565 and 604/605 close on the next line;
  96, 156 and 407 never close; 341 and 645 end
  in a `)` with no opening; kept. Lines 84,
  300, 341, 633, 777, 779 and 834 start with a
  small letter; kept.
- Part 22 misprints, translated as the word
  meant: line 61 «այլ ա զգ» (այլ ազգ), 66
  «Յողովտոս» (Azotus), 67 «Նիկանո վրա»
  (Nikanor) and «եկն անտի ոքացի» (a proselyte
  of Antioch), 76 «զբական» (զբնական), 344
  «երեց որդին» (the elder son), 385 «որոյ էր
  կենաց» read as an ear (հասկ) of life,
  threshed with stones, 551 «այդ» (այգ,
  morning), 682 «Լուրիկէ» (Illyricum), 840
  «փոքր ոգի» (light).
- Part 22 lines where a word is missing, added
  in `( )`: 40 (պսակ), 335 (Քրիստոս), 385
  (հասկ), 456 (դարձան) and (Պողոսին) (the
  line is garbled: eight thousand turned at
  Peter's two sermons), 518 (լուսինը), 669
  (թողնի), 734 (Տիրոջ), 854 (բարձրանում են).
- Part 22 kept as it stands: line 538 is a
  false start of 539; 560 sums 1 to 17 as
  ՃԾԴ (154, not 153) and has «ԺԷ ԺԷ»; 401 is
  garbled («որք ստացան զաշխարհ եւ զքեզ
  գթասցիս ի նա», translated word for word);
  496 says the Romans took their flaw on the
  incarnation at Chalcedon and will be one
  with us after the Antichrist.
- Part 22 quotations: 103/104 and 493/494
  close on the next line; 266, 278, 383, 692
  and 704 never close; 394 opens twice and 397
  ends in a `)` with no opening; kept. Lines
  61, 104, 271, 384, 418, 494, 612, 723 and
  831 start with a small letter; kept.
- Part 23 line 10 has «Պայծ առ» and «հաենդէսս»
  (Պայծառ, հանդէսս); translated as meant.
- Part 23 lines 28 and 30 both start
  «Երկրորդ»: kept.
- Part 23 lines 434 and 435 both start
  «Երրորդ»: kept.
- Part 23 line 431 has «դիատնոց» for դիտանոց;
  translated so.
- Part 23 line 450 opens a quotation (Isaiah)
  that is never closed; kept as in the Grabar.
- Part 23 line 577 reads «հայրն էր որ բոց ...
  այեաց»: «որբոց» and «այրեաց» (orphans,
  widows) are meant and translated.
- Part 23 lines 530, 534–536, 593 and 674 (the
  eulogy's ornate prose) are partly garbled;
  translated by the sense.
